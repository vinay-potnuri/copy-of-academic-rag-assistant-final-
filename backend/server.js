/**
 * NODE.JS BACKEND GATEWAY
 * 
 * Responsibilities:
 * 1. Authenticate requests using Firebase Admin SDK
 * 2. Proxy PDF uploads to Python RAG Service
 * 3. Proxy Queries to Python RAG Service
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const FormData = require('form-data');
const axios = require('axios');
const admin = require('firebase-admin');
const path = require('path');
require('dotenv').config();

// --- CONFIG ---
const PORT = process.env.PORT || 3000;
const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || 'http://localhost:5000';

// --- FIREBASE SETUP ---
// You must place 'serviceAccountKey.json' in the backend folder
// Get this from Firebase Console -> Project Settings -> Service Accounts
try {
  const serviceAccount = require('./serviceAccountKey.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
  console.log("Firebase Admin Initialized successfully.");
} catch (error) {
  console.warn("WARNING: 'serviceAccountKey.json' not found or invalid. Auth verification will fail.");
  console.warn("Please download it from Firebase Console and place it in the backend/ folder.");
}

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

// --- AUTH MIDDLEWARE ---
const checkAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).send('Unauthorized: No token provided');
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    // Verify the real Firebase ID Token
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // Determine Role (Simple email check for demo)
    const role = decodedToken.email && decodedToken.email.includes('admin') ? 'ADMIN' : 'STUDENT';
    
    req.user = { 
      uid: decodedToken.uid, 
      email: decodedToken.email,
      role: role 
    };
    next();
  } catch (error) {
    console.error("Token Verification Error:", error.code || error.message);
    res.status(401).send('Unauthorized: Invalid Token');
  }
};

// --- ROUTES ---

// 1. Admin Upload
app.post('/api/admin/upload', checkAuth, upload.single('file'), async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).send('Access Denied: Admins only');
  }
  
  if (!req.file) return res.status(400).send('No file uploaded');

  try {
    // Proxy file to Python Service
    const form = new FormData();
    form.append('file', req.file.buffer, req.file.originalname);

    const response = await axios.post(`${RAG_SERVICE_URL}/ingest`, form, {
      headers: { ...form.getHeaders() }
    });

    res.json(response.data);
  } catch (error) {
    console.error('RAG Service Error:', error.message);
    res.status(500).json({ success: false, message: 'RAG Service processing failed' });
  }
});

// 2. Student Query
app.post('/api/query', checkAuth, async (req, res) => {
  const { question } = req.body;
  if (!question) return res.status(400).send('Question required');

  try {
    const response = await axios.post(`${RAG_SERVICE_URL}/query`, { question });
    res.json(response.data);
  } catch (error) {
    console.error('Query Error:', error.message);
    res.status(500).json({ role: 'assistant', content: 'System error.' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend Gateway running on port ${PORT}`);
});
