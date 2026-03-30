# AI Academic Rule Assistant (RAG-Based)

An AI-powered web application that helps students and faculty instantly get **accurate, source-verified answers** from official academic documents such as regulations, exam rules, and circulars using **Retrieval-Augmented Generation (RAG)**.

---

## 🚩 Problem Statement

Colleges store critical academic information (regulations, attendance rules, exam guidelines, circulars) in large and unstructured PDF documents.

- Students struggle to find correct information quickly  
- Faculty spend time repeatedly answering the same questions  
- Manual search leads to confusion and misinformation  

---

## 💡 Solution

**AI Academic Rule Assistant** uses **Retrieval-Augmented Generation (RAG)** to provide:

- Answers generated **only from official uploaded documents**
- No hallucinations or guessing
- Clear, trustworthy academic information
- Fast and intuitive user experience

Users can ask questions in natural language and receive **document-backed answers**.

---

## 🧠 Key Features

- Natural language academic question answering  
- AI responses restricted to document content  
- Support for college regulations (R20 / R21 / exam rules)  
- Vector-based semantic search using FAISS  
- Secure API key handling with environment variables  
- Clean, student-friendly web interface  

---

## 🛠️ Tech Stack

### Frontend
- React.js
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Python
- Flask
- Flask-CORS

### AI & RAG
- Google Gemini API
- Sentence Transformers
- FAISS (Vector Database)

### Utilities
- PyPDF
- python-dotenv

---

## 📂 Project Structure

```
academic-rag-assistant/
│
├── rag_service/
│   ├── app.py
│   ├── requirements.txt
│
├── src/
│   ├── App.tsx
│   ├── main.tsx
│
├── public/
│
├── package.json
├── vite.config.ts
├── README.md
├── .gitignore
```

---

## ▶️ Run Locally

### Prerequisites
- Node.js (v18+ recommended)
- Python 3.9+
- Git

---

### 🔹 Frontend Setup

```bash
npm install
npm run dev
```

---

### 🔹 Backend Setup

```bash
cd rag_service
pip install -r requirements.txt
python app.py
```

---

## 🔐 Environment Variables

Create a `.env` file in the project root or backend folder:

```
GEMINI_API_KEY=your_google_gemini_api_key
```

> ⚠️ Never commit `.env` files to GitHub

---

## 🎯 Use Cases

- Students checking attendance or pass criteria  
- Faculty verifying exam regulations  
- College helpdesk automation  
- Academic policy clarification  

---

## 🚀 Future Enhancements

- Role-based access (Student / Faculty / Admin)
- Source highlighting with page numbers
- Analytics dashboard for popular queries
- Multi-document support
- Deployment on cloud platforms

---

## 📜 License

This project is developed for **academic and hackathon purposes**.

📸 Screenshots


<img width="1200" height="675" alt="image" src="https://github.com/user-attachments/assets/11466a2f-4fe9-4824-8e26-ac86f754a2cc" />



