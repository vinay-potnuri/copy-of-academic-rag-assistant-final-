import { authService } from './firebase';
import { ChatMessage, Source, UploadStatus, QuizQuestion } from '../types';
import { GoogleGenAI, Modality } from "@google/genai";
import * as pdfjsLib from 'pdfjs-dist';

// Set worker source for PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.0.379/build/pdf.worker.min.mjs`;

const LOCAL_STORAGE_KEY = 'academic_rag_docs';

// --- API KEY SETUP ---
// Using process.env.API_KEY directly as per guidelines.
// Assume process.env.API_KEY is available.

// Initial instance
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- CLIENT SIDE KNOWLEDGE BASE (LocalStorage) ---

interface StoredDoc {
    filename: string;
    text: string;
    timestamp: number;
}

const KnowledgeBase = {
    save: (filename: string, text: string) => {
        const docs = KnowledgeBase.getAll();
        const filtered = docs.filter(d => d.filename !== filename);
        filtered.push({ filename, text, timestamp: Date.now() });
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
    },

    getAll: (): StoredDoc[] => {
        try {
            const data = localStorage.getItem(LOCAL_STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error("Failed to load knowledge base", e);
            return [];
        }
    },

    getContextString: (): string => {
        const docs = KnowledgeBase.getAll();
        if (docs.length === 0) return "";
        
        return docs.map(d => `
        --- DOCUMENT START: ${d.filename} ---
        ${d.text.substring(0, 30000)} // Increased limit slightly
        --- DOCUMENT END ---
        `).join('\n');
    },

    getSourcesForUI: (): UploadStatus[] => {
        return KnowledgeBase.getAll().map(d => ({
            filename: d.filename,
            status: 'done',
            message: 'Indexed in Browser Memory'
        }));
    }
};

const DEFAULT_CONTEXT = `
OFFICIAL UNIVERSITY REGULATIONS (DEFAULT FALLBACK)
[Page 1] 1. ATTENDANCE POLICY: Minimum 75% attendance required.
[Page 1] 2. GRADING: Pass mark is 50%.
`;

// Helper to extract text from PDF file
const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            // Explicitly marking pages for the AI to find
            fullText += `\n--- PAGE ${i} START ---\n${pageText}\n--- PAGE ${i} END ---\n`;
        }
        return fullText;
    } catch (e) {
        console.error("PDF Parsing failed", e);
        throw new Error("Could not parse PDF text.");
    }
};

// --- GENAI FUNCTIONS ---

const getGeminiResponse = async (question: string, mode: 'concise' | 'detailed' = 'detailed', language: string = 'English', mediaBase64?: string, mediaType?: 'image' | 'video'): Promise<ChatMessage> => {
    try {
        let context = KnowledgeBase.getContextString();
        if (!context) context = DEFAULT_CONTEXT;

        const modeInstruction = mode === 'concise' 
            ? "STYLE: Be extremely brief. Just give the rule/fact."
            : "STYLE: Provide a detailed explanation with examples if possible.";

        // CRITICAL UPDATE: Enforcing Citations in System Prompt
        let systemPrompt = `
            You are an expert University Administrative and Academic Assistant.
            
            CONTEXT DOCUMENTS (Regulations/Syllabus): 
            ${context}
            
            USER SETTINGS:
            - Mode: ${mode}
            - Language: ${language} (OUTPUT MUST BE IN THIS LANGUAGE)
            
            INSTRUCTIONS:
            1. Answer strictly based on the CONTEXT DOCUMENTS provided above.
            2. **MANDATORY CITATION**: You MUST explicitly mention the Page Number for every fact you state. 
               - Format: "Your answer here... (Source: Page X)"
               - If the context has "--- PAGE X START ---", use X as the page number.
               - If you cannot find the page number, say "(Source: General Context)".
            3. If the user provides an IMAGE or VIDEO, analyze it and relate it to the context.
            4. ${modeInstruction}
            5. Use Markdown formatting (bolding key terms).
        `;

        let parts: any[] = [];

        // Handle Media (Image or Video)
        if (mediaBase64 && mediaType) {
            const base64Data = mediaBase64.split(',')[1] || mediaBase64;
            const mimeType = mediaType === 'video' ? 'video/mp4' : 'image/jpeg';
            
            parts.push({
                inlineData: {
                    mimeType: mimeType,
                    data: base64Data
                }
            });
            
            let mediaPrompt = mediaType === 'video' 
                ? `Analyze this lecture video snippet. ${question || "Summarize the key topics discussed."}` 
                : `Analyze this image. ${question}`;

            parts.push({ text: "USER REQUEST: " + mediaPrompt });
        } else {
             parts.push({ text: `USER QUESTION: "${question}"` });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview', 
            contents: { parts: parts },
            config: {
                systemInstruction: systemPrompt
            }
        });

        return {
            id: Date.now().toString(),
            role: 'assistant',
            content: response.text || "I apologize, I couldn't generate a response.",
            sources: [],
            timestamp: Date.now()
        };

    } catch (e: any) {
        console.error("Gemini Fallback Error:", e);
        return {
            id: Date.now().toString(),
            role: 'assistant',
            content: "Error connecting to AI service. Please try again. (" + e.message + ")",
            timestamp: Date.now()
        };
    }
};

const generateQuizFromContext = async (): Promise<ChatMessage> => {
    try {
        let context = KnowledgeBase.getContextString();
        if (!context) context = DEFAULT_CONTEXT;

        const prompt = `
            Based on the following CONTEXT DOCUMENTS, generate a strictly structured JSON quiz.
            
            CONTEXT:
            ${context.substring(0, 10000)}

            REQUIREMENTS:
            1. Generate exactly 3 Multiple Choice Questions.
            2. Return ONLY raw JSON. Do not use Markdown code blocks.
            3. Format:
            [
                {
                    "question": "Question text here?",
                    "options": ["Option A", "Option B", "Option C", "Option D"],
                    "correctAnswer": 0
                }
            ]
            4. correctAnswer is the index (0-3) of the correct option.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: { parts: [{ text: prompt }] },
        });

        let jsonStr = response.text || "[]";
        // Clean markdown if present
        jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
        
        let quizData: QuizQuestion[] = [];
        try {
            quizData = JSON.parse(jsonStr);
        } catch (parseError) {
            console.error("JSON Parse Error", parseError);
            return {
                id: Date.now().toString(),
                role: 'assistant',
                content: "I created a quiz but had trouble formatting it. Please try again.",
                timestamp: Date.now()
            }
        }

        return {
            id: Date.now().toString(),
            role: 'quiz',
            content: "Here is a quick practice quiz based on your uploaded documents:",
            quizData: quizData,
            timestamp: Date.now()
        };

    } catch (e) {
        console.error("Quiz Gen Error", e);
        return {
            id: Date.now().toString(),
            role: 'assistant',
            content: "Failed to generate quiz. Please ensure documents are uploaded.",
            timestamp: Date.now()
        };
    }
}

// Generate Speech using Gemini 2.5 TTS
const generateSpeechFromText = async (text: string): Promise<string | undefined> => {
    try {
        // Limit text length for demo to prevent huge usage
        const cleanText = text.substring(0, 500); 
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: cleanText }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        // Using 'Kore' as a balanced voice, behaves relatively well for mixed content
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        
        return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    } catch (e) {
        console.error("TTS Error:", e);
        return undefined;
    }
}

export const apiService = {
  uploadDocument: async (file: File): Promise<{ success: boolean; message: string }> => {
    try {
        const text = await extractTextFromPDF(file);
        KnowledgeBase.save(file.name, text);
        await new Promise(resolve => setTimeout(resolve, 1000));
        return { success: true, message: 'Processed & Saved to Browser Memory' };
    } catch (e) {
        return { success: false, message: 'Failed to read PDF content.' };
    }
  },

  getUploadedDocuments: async (): Promise<UploadStatus[]> => {
      await new Promise(resolve => setTimeout(resolve, 300));
      return KnowledgeBase.getSourcesForUI();
  },

  askQuestion: async (question: string, mode: 'concise' | 'detailed', language: string, mediaBase64?: string, mediaType?: 'image' | 'video'): Promise<ChatMessage> => {
    return getGeminiResponse(question, mode, language, mediaBase64, mediaType);
  },

  generateQuiz: async (): Promise<ChatMessage> => {
      return generateQuizFromContext();
  },

  generateSpeech: async (text: string): Promise<string | undefined> => {
      return generateSpeechFromText(text);
  }
};