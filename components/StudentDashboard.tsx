import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Bot, FileText, Sparkles, BookOpen, Clock, ArrowUp, Mic, Volume2, Copy, Check, ArrowRight, CornerDownLeft, Info, StopCircle, Download, Trash2, Zap, AlignLeft, Bookmark, Globe, Languages, Image as ImageIcon, X, Video, BrainCircuit, PlayCircle, HelpCircle, Trophy, Film, Search, CheckCircle, Loader2 } from 'lucide-react';
import { apiService } from '../services/api';
import { ChatMessage, QuizQuestion } from '../types';
import ReactMarkdown from 'react-markdown';

interface ExtendedMessage extends ChatMessage {
    isBookmarked?: boolean;
    hasMedia?: boolean;
}

export const StudentDashboard: React.FC = () => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<ExtendedMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [studyMode, setStudyMode] = useState<'concise' | 'detailed'>('detailed');
  const [language, setLanguage] = useState<'English' | 'Telugu' | 'Hindi'>('English');
  const [showBookmarks, setShowBookmarks] = useState(false);

  // Media State
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Voice States
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null); 
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Quiz State (Local to component for interactivity)
  const [quizAnswers, setQuizAnswers] = useState<{[msgId: string]: {[qIndex: number]: number}}>({});

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!showBookmarks) {
        scrollToBottom();
    }
  }, [messages, loading, showBookmarks, selectedMedia]);

  // Cleanup
  useEffect(() => {
    return () => {
        window.speechSynthesis.cancel();
        if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  // Ensure voices are loaded (Chrome quirk)
  useEffect(() => {
      const loadVoices = () => { window.speechSynthesis.getVoices(); };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  const handleAsk = async (e?: React.FormEvent, manualQuery?: string) => {
    if (e) e.preventDefault();
    const q = manualQuery || query;
    if (!q.trim() && !selectedMedia) return;

    if (showBookmarks) setShowBookmarks(false);
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
    }

    const currentMedia = selectedMedia;
    const currentType = mediaType;

    // Reset Input
    setQuery('');
    setSelectedMedia(null);
    setMediaType(null);

    const userMsg: ExtendedMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: q || (currentType === 'video' ? "Analyze this lecture video" : "Analyze this image"),
      timestamp: Date.now(),
      hasMedia: !!currentMedia
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    const response = await apiService.askQuestion(
        userMsg.content, 
        studyMode, 
        language, 
        currentMedia || undefined, 
        currentType || undefined
    );

    setMessages(prev => [...prev, response]);
    setLoading(false);
  };

  const handleGenerateQuiz = async () => {
      setLoading(true);
      setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'user',
          content: "Generate a practice quiz for me.",
          timestamp: Date.now()
      }]);

      const response = await apiService.generateQuiz();
      setMessages(prev => [...prev, response]);
      setLoading(false);
  }

  // --- Media Handlers ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          
          if (type === 'video' && file.size > 20 * 1024 * 1024) {
              alert("Video file too large for demo. Please use files under 20MB.");
              return;
          }

          const reader = new FileReader();
          reader.onloadend = () => {
              setSelectedMedia(reader.result as string);
              setMediaType(type);
          };
          reader.readAsDataURL(file);
      }
  };

  const removeMedia = () => {
      setSelectedMedia(null);
      setMediaType(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (videoInputRef.current) videoInputRef.current.value = '';
  };

  // --- Quiz Logic ---
  const handleQuizOptionClick = (msgId: string, qIndex: number, optionIndex: number) => {
      setQuizAnswers(prev => ({
          ...prev,
          [msgId]: {
              ...(prev[msgId] || {}),
              [qIndex]: optionIndex
          }
      }));
  };

  // --- Voice Input Logic ---
  const toggleListening = () => {
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
        return;
    }

    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert("Your browser does not support voice input.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition; 
    recognition.continuous = false; 
    recognition.interimResults = true; 
    recognition.lang = language === 'Telugu' ? 'te-IN' : language === 'Hindi' ? 'hi-IN' : 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
        }
        if (finalTranscript) setQuery(prev => finalTranscript); 
    };

    recognition.start();
  };

  // --- Helpers (Export, Clear, Speak) ---
  const handleExport = () => {
    if (messages.length === 0) return;
    const text = messages.map(m => `[${m.role.toUpperCase()}]: ${m.content}`).join('\n\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Chat_History.txt`;
    a.click();
  };

  const handleClear = () => {
    window.speechSynthesis.cancel();
    setMessages([]);
    setQuery('');
    setSelectedMedia(null);
    setMediaType(null);
    setQuizAnswers({});
    setSpeakingId(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const speakText = (text: string, id: string) => {
      if (speakingId === id) { window.speechSynthesis.cancel(); setSpeakingId(null); return; }
      window.speechSynthesis.cancel();
      
      const cleanText = text
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')
        .replace(/#/g, '')
        .replace(/\[.*?\]/g, '') 
        .replace(/\(.*?\)/g, '') 
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanText);

      const voices = window.speechSynthesis.getVoices();
      let selectedVoice = null;

      if (language === 'Telugu') {
          selectedVoice = voices.find(v => v.name.toLowerCase().includes('telugu') || v.lang === 'te-IN');
          if (!selectedVoice) selectedVoice = voices.find(v => v.lang === 'hi-IN');
          utterance.lang = 'te-IN';
      } 
      else if (language === 'Hindi') {
          selectedVoice = voices.find(v => v.name.toLowerCase().includes('hindi') || v.lang === 'hi-IN');
          utterance.lang = 'hi-IN';
      } 
      else {
          selectedVoice = voices.find(v => v.lang === 'en-US' && !v.name.includes('Google')); 
          if (!selectedVoice) selectedVoice = voices.find(v => v.lang === 'en-US');
          utterance.lang = 'en-US';
      }

      if (selectedVoice) {
          utterance.voice = selectedVoice;
      }

      utterance.onend = () => setSpeakingId(null);
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
  };

  const toggleBookmark = (id: string) => {
      setMessages(prev => prev.map(m => m.id === id ? { ...m, isBookmarked: !m.isBookmarked } : m));
  };
  const getBookmarkedMessages = () => messages.filter(m => m.isBookmarked);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white/50 backdrop-blur-sm rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 overflow-hidden relative">
      
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between px-6 py-3 border-b border-white/40 bg-white/40 backdrop-blur-md sticky top-0 z-20 gap-2">
         <div className="flex items-center gap-3">
             <div className="flex bg-white border border-slate-200 rounded-lg p-0.5 shadow-sm">
                {(['English', 'Telugu', 'Hindi'] as const).map((lang) => (
                    <button key={lang} onClick={() => setLanguage(lang)} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${language === lang ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:text-slate-800'}`}>{lang.slice(0,3)}</button>
                ))}
             </div>
             <button onClick={() => setShowBookmarks(!showBookmarks)} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${showBookmarks ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-white text-slate-600 border-slate-200'}`}>
                <Bookmark className={`h-3.5 w-3.5 ${showBookmarks ? 'fill-amber-600' : ''}`} /> Saved ({getBookmarkedMessages().length})
             </button>
         </div>

         {/* Toolkit Shortcuts */}
         <div className="flex items-center gap-2">
             <button onClick={handleGenerateQuiz} disabled={loading} className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-200 transition-all">
                <BrainCircuit className="h-3.5 w-3.5" /> Take Quiz
             </button>
             {messages.length > 0 && (
                 <>
                    <button onClick={handleExport} disabled={loading} className="p-2 text-slate-400 hover:text-brand-600 bg-white rounded-lg disabled:opacity-50"><Download className="h-4 w-4" /></button>
                    <button onClick={handleClear} className="p-2 text-slate-400 hover:text-red-500 bg-white rounded-lg" title="Clear Chat"><Trash2 className="h-4 w-4" /></button>
                 </>
             )}
         </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow overflow-y-auto space-y-8 p-6 md:p-10 scroll-smooth custom-scrollbar pb-40">
        
        {showBookmarks ? (
            <div className="max-w-3xl mx-auto space-y-4">
                <h3 className="text-xl font-bold text-center mb-6">Saved Notes</h3>
                {getBookmarkedMessages().map(msg => (
                    <div key={msg.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                        <ReactMarkdown className="prose prose-sm">{msg.content}</ReactMarkdown>
                        <button onClick={() => toggleBookmark(msg.id)} className="mt-3 text-xs text-red-500 font-bold flex gap-1"><Trash2 className="h-3 w-3"/> Remove</button>
                    </div>
                ))}
                {getBookmarkedMessages().length === 0 && <p className="text-center text-slate-400">No saved notes.</p>}
                <button onClick={() => setShowBookmarks(false)} className="block mx-auto mt-6 text-brand-600 font-bold text-sm">Back to Chat</button>
            </div>
        ) : (
        <>
            {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 animate-fade-in-up">
                <div className="w-16 h-16 bg-gradient-to-tr from-brand-100 to-indigo-100 rounded-3xl flex items-center justify-center mb-6 shadow-sm">
                    <Sparkles className="h-8 w-8 text-brand-600" />
                </div>
                <h3 className="text-3xl font-bold text-slate-900 mb-4">Academic Assistant <span className="text-brand-600">Pro</span></h3>
                <p className="text-slate-500 mb-8 font-medium">Upload docs, images, or <span className="text-indigo-600 font-bold bg-indigo-50 px-1 rounded">Lecture Videos</span> to get started.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
                    <button onClick={() => videoInputRef.current?.click()} className="p-4 bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md rounded-2xl flex items-center gap-4 text-left group transition-all">
                        <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl group-hover:scale-110 transition-transform"><Video className="h-5 w-5" /></div>
                        <div><h4 className="font-bold text-slate-800 text-sm">Analyze Video</h4><p className="text-xs text-slate-400">Upload lecture recording</p></div>
                    </button>
                    <button onClick={handleGenerateQuiz} className="p-4 bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-md rounded-2xl flex items-center gap-4 text-left group transition-all">
                        <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl group-hover:scale-110 transition-transform"><BrainCircuit className="h-5 w-5" /></div>
                        <div><h4 className="font-bold text-slate-800 text-sm">Generate Quiz</h4><p className="text-xs text-slate-400">Test your knowledge</p></div>
                    </button>
                </div>
            </div>
            ) : (
            messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in w-full`}>
                <div className={`flex max-w-[95%] md:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-4`}>
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm mt-1 ${msg.role === 'user' ? 'bg-brand-600 text-white' : 'bg-white border border-slate-100 text-brand-600'}`}>
                        {msg.role === 'user' ? <User className="h-5 w-5" /> : msg.role === 'quiz' ? <HelpCircle className="h-6 w-6 text-indigo-600"/> : <Bot className="h-6 w-6" />}
                    </div>

                    <div className="flex flex-col gap-2 min-w-0 w-full">
                        <div className={`p-6 rounded-3xl relative shadow-sm ${msg.role === 'user' ? 'bg-brand-600 text-white rounded-tr-sm' : 'bg-white border border-slate-100 text-slate-800 rounded-tl-sm'}`}>
                            
                            {msg.hasMedia && msg.role === 'user' && (
                                <div className="mb-3 rounded-xl overflow-hidden border border-white/20 bg-white/10 p-2 flex items-center gap-2 text-xs font-bold text-white/90">
                                    <Video className="h-3 w-3" /> Media Attached
                                </div>
                            )}

                            {/* QUIZ RENDERER */}
                            {msg.role === 'quiz' && msg.quizData ? (
                                <div className="space-y-6 w-full">
                                    <h3 className="text-lg font-bold text-indigo-900 border-b border-indigo-100 pb-2 flex items-center gap-2">
                                        <BrainCircuit className="h-5 w-5" /> Practice Quiz
                                    </h3>
                                    {msg.quizData.map((q, qIdx) => {
                                        const selected = quizAnswers[msg.id]?.[qIdx];
                                        const isCorrect = selected === q.correctAnswer;
                                        const isAnswered = selected !== undefined;

                                        return (
                                            <div key={qIdx} className="space-y-3">
                                                <p className="font-semibold text-slate-800 text-sm">{qIdx + 1}. {q.question}</p>
                                                <div className="grid grid-cols-1 gap-2">
                                                    {q.options.map((opt, oIdx) => (
                                                        <button
                                                            key={oIdx}
                                                            disabled={isAnswered}
                                                            onClick={() => handleQuizOptionClick(msg.id, qIdx, oIdx)}
                                                            className={`text-left px-4 py-3 rounded-xl text-sm font-medium transition-all border ${
                                                                isAnswered 
                                                                    ? oIdx === q.correctAnswer 
                                                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                                                                        : selected === oIdx 
                                                                            ? 'bg-red-50 border-red-200 text-red-800'
                                                                            : 'bg-slate-50 border-slate-100 text-slate-400'
                                                                    : 'bg-white border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
                                                            }`}
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <span>{opt}</span>
                                                                {isAnswered && oIdx === q.correctAnswer && <CheckCircle className="h-4 w-4 text-emerald-600" />}
                                                                {isAnswered && selected === oIdx && oIdx !== q.correctAnswer && <X className="h-4 w-4 text-red-500" />}
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {/* Score Calculation Display */}
                                    {(() => {
                                        const total = msg.quizData.length;
                                        const answered = Object.keys(quizAnswers[msg.id] || {}).length;
                                        if (answered === total) {
                                            let score = 0;
                                            msg.quizData.forEach((q, i) => {
                                                if (quizAnswers[msg.id]?.[i] === q.correctAnswer) score++;
                                            });
                                            return (
                                                <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border border-indigo-100 animate-fade-in flex items-center justify-center gap-4">
                                                    <div className="p-3 bg-white rounded-full shadow-sm text-yellow-500"><Trophy className="h-6 w-6" /></div>
                                                    <div>
                                                        <h4 className="font-bold text-indigo-900">Quiz Completed!</h4>
                                                        <p className="text-indigo-700 text-sm">You scored <span className="font-extrabold text-xl">{score}/{total}</span></p>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        return null;
                                    })()}
                                </div>
                            ) : (
                                <ReactMarkdown className={`prose prose-sm max-w-none ${msg.role === 'user' ? 'text-white prose-invert' : 'text-slate-700'}`}>
                                    {msg.content}
                                </ReactMarkdown>
                            )}
                            
                            {/* Actions for Assistant Messages */}
                            {msg.role !== 'user' && (
                                <div className="mt-4 flex gap-2">
                                    <button onClick={() => toggleBookmark(msg.id)} className={`p-1.5 rounded-full ${msg.isBookmarked ? 'text-amber-500 bg-amber-50' : 'text-slate-400 hover:bg-slate-50'}`}><Bookmark className={`h-4 w-4 ${msg.isBookmarked ? 'fill-current' : ''}`} /></button>
                                    <button onClick={() => speakText(msg.content, msg.id)} className={`p-1.5 rounded-full ${speakingId === msg.id ? 'text-brand-600 bg-brand-50' : 'text-slate-400 hover:bg-slate-50'}`}><Volume2 className="h-4 w-4" /></button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                </div>
            )))}
            
            {loading && (
            <div className="flex justify-start animate-fade-in w-full">
                <div className="flex items-end gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center ring-4 ring-slate-50">
                        <Bot className="h-6 w-6 text-brand-600" />
                    </div>
                    <div className="bg-white border border-slate-100 px-6 py-4 rounded-3xl rounded-tl-sm shadow-sm flex items-center gap-3">
                         <div className="flex gap-1.5"><div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce"></div><div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce delay-100"></div></div>
                         <span className="text-xs font-bold text-slate-400 uppercase">Generating</span>
                    </div>
                </div>
            </div>
            )}
            <div ref={messagesEndRef} />
        </>
        )}
      </div>

      {/* Input Area */}
      {!showBookmarks && (
        <div className="absolute bottom-6 left-0 right-0 px-4 md:px-10 z-20">
            <div className="max-w-4xl mx-auto">
                {selectedMedia && (
                    <div className="mb-2 ml-2 animate-fade-in-up inline-block relative group">
                        <div className="absolute -top-2 -right-2 bg-slate-900 text-white rounded-full p-1 cursor-pointer hover:bg-red-500 z-10" onClick={removeMedia}><X className="h-3 w-3" /></div>
                        {mediaType === 'video' ? (
                            <div className="h-20 w-32 bg-slate-800 rounded-xl flex items-center justify-center border-2 border-white shadow-lg"><Video className="text-white h-8 w-8" /></div>
                        ) : (
                            <img src={selectedMedia} className="h-20 w-auto rounded-xl border-2 border-white shadow-lg object-cover" />
                        )}
                    </div>
                )}

                <form onSubmit={(e) => handleAsk(e)} className="relative group">
                <div className={`absolute inset-0 bg-brand-500 rounded-2xl blur opacity-20 transition-opacity duration-300 ${loading ? 'opacity-0' : 'group-hover:opacity-30'}`}></div>
                <div className={`relative flex items-center bg-white/90 backdrop-blur-xl border shadow-2xl shadow-brand-900/10 rounded-2xl overflow-hidden transition-all duration-300 focus-within:ring-2 focus-within:ring-brand-500/20 focus-within:border-brand-300 ${isListening ? 'border-red-400 ring-4 ring-red-50' : 'border-white/50'}`}>
                    
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={isListening ? "Listening..." : selectedMedia ? `Analyzing ${mediaType}...` : "Ask, Upload Video, or Generate Quiz..."}
                        disabled={loading}
                        className="w-full pl-6 pr-36 py-5 bg-transparent outline-none text-slate-900 placeholder-slate-400 font-medium text-base"
                    />
                    
                    <div className="absolute right-3 flex items-center gap-2">
                        {/* Hidden Inputs */}
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileSelect(e, 'image')} />
                        <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={(e) => handleFileSelect(e, 'video')} />

                        <div className="flex bg-slate-100 rounded-lg p-0.5">
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="p-1.5 hover:bg-white rounded-md text-slate-400 hover:text-slate-700 transition-colors" title="Image"><ImageIcon className="h-4 w-4" /></button>
                            <button type="button" onClick={() => videoInputRef.current?.click()} className="p-1.5 hover:bg-white rounded-md text-slate-400 hover:text-indigo-600 transition-colors" title="Video"><Video className="h-4 w-4" /></button>
                        </div>

                        <button type="button" onClick={toggleListening} className={`p-2 rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-slate-100 text-slate-400'}`}>
                            {isListening ? <StopCircle className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                        </button>
                        <div className="h-6 w-[1px] bg-slate-200"></div>
                        <button type="submit" disabled={loading || (!query.trim() && !selectedMedia)} className="p-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:bg-slate-100 disabled:text-slate-300 transition-all shadow-lg shadow-brand-600/20">
                            <ArrowUp className="h-5 w-5 stroke-[2.5]" />
                        </button>
                    </div>
                </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};