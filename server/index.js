const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const multer = require('multer');

// OpenAI — used only for Whisper audio transcription
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Gemini — used for chatbot and complaint text analysis
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const geminiModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

const upload = multer({ dest: 'uploads/' });

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PATCH"]
  }
});

const DB_PATH = path.join(__dirname, 'db.json');
const RAG_DOCS_PATH = path.join(__dirname, 'ragDocs.json');
const PORT = 5000;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@complaintiq.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

app.use(cors());
app.use(express.json());

// Initialize DB if not exists
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({
    users: [],
    complaints: []
  }, null, 2));
}

const getDB = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
const saveDB = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
const getRagDocs = () => {
  if (!fs.existsSync(RAG_DOCS_PATH)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(RAG_DOCS_PATH, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'to',
  'for', 'of', 'in', 'on', 'at', 'by', 'and', 'or', 'but', 'if', 'then', 'than',
  'this', 'that', 'these', 'those', 'it', 'its', 'with', 'as', 'from', 'about',
  'can', 'could', 'should', 'would', 'how', 'what', 'when', 'where', 'why', 'who',
  'i', 'you', 'we', 'they', 'he', 'she', 'my', 'your', 'our', 'their', 'me', 'us',
  'do', 'does', 'did', 'done', 'have', 'has', 'had', 'will', 'just'
]);

const tokenize = (text) => {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t && t.length > 1 && !STOP_WORDS.has(t));
};

const termFrequencyMap = (tokens) => {
  const map = new Map();
  for (const token of tokens) {
    map.set(token, (map.get(token) || 0) + 1);
  }
  return map;
};

const overlapScore = (queryMap, docMap) => {
  let score = 0;
  for (const [token, qCount] of queryMap.entries()) {
    if (docMap.has(token)) {
      score += qCount * docMap.get(token);
    }
  }
  return score;
};

const buildRagContext = (query, db) => {
  const complaintDocs = (db.complaints || []).slice(0, 80).map((c) => ({
    source: `complaint:${c.id}`,
    text: `Complaint ${c.id} from ${c.date}. Category: ${c.category}. Priority: ${c.priority}. Department: ${c.department}. Status: ${c.status}. Description: ${c.text}`
  }));

  const docsFromFile = getRagDocs().map((doc, idx) => ({
    source: doc.title ? `doc:${doc.title}` : `doc:${idx + 1}`,
    text: `${doc.title || 'Knowledge Base'} - ${doc.content || ''}`
  }));

  const corpus = [...docsFromFile, ...complaintDocs];
  const queryTokens = tokenize(query);
  if (!queryTokens.length || !corpus.length) return [];

  const queryMap = termFrequencyMap(queryTokens);
  const scored = corpus
    .map((doc) => {
      const score = overlapScore(queryMap, termFrequencyMap(tokenize(doc.text)));
      return { ...doc, score };
    })
    .filter((doc) => doc.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return scored;
};

// --- API ROUTES ---

// Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const db = getDB();

  if (email === ADMIN_EMAIL) {
    return res.status(403).json({ error: 'Please use Admin Login for admin access' });
  }
  
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  
  res.json({ ...user, isAdmin: false });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Invalid admin credentials' });
  }

  return res.json({ id: 'admin', name: 'Admin', email: ADMIN_EMAIL, isAdmin: true });
});

// Register
app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body;
  const db = getDB();
  
  if (db.users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }
  
  const newUser = {
    id: 'U' + Date.now().toString().slice(-6),
    name, email, password,
    joinedDate: new Date().toISOString().split('T')[0]
  };
  
  db.users.push(newUser);
  saveDB(db);
  res.json({ ...newUser, isAdmin: false });
});

// Get Complaints
app.get('/api/complaints', (req, res) => {
  const { userId, isAdmin } = req.query;
  const db = getDB();
  
  if (isAdmin === 'true') {
    return res.json(db.complaints);
  }
  
  const filtered = db.complaints.filter(c => c.userId === userId);
  res.json(filtered);
});

// Track Complaint by ID
app.get('/api/complaints/:id', (req, res) => {
  const db = getDB();
  const complaint = db.complaints.find(c => c.id === req.params.id);
  if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
  res.json(complaint);
});

// Submit Complaint
app.post('/api/complaints', (req, res) => {
  const db = getDB();
  const { text, location, contact, category, priority, department, userId } = req.body;
  
  const newId = 'CIQ-' + String(db.complaints.length + 1).padStart(3, '0');
  const newComplaint = {
    id: newId,
    userId,
    text, location, contact, category, priority, department,
    status: 'Pending',
    date: new Date().toISOString().split('T')[0]
  };
  
  db.complaints.unshift(newComplaint);
  saveDB(db);
  
  // Real-time notification to admins
  io.emit('new_complaint', newComplaint);
  
  res.json(newComplaint);
});

// Update Status
app.patch('/api/complaints/:id', (req, res) => {
  const { status } = req.body;
  const db = getDB();
  const idx = db.complaints.findIndex(c => c.id === req.params.id);
  
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  
  db.complaints[idx].status = status;
  saveDB(db);
  
  // Real-time notification to the user
  io.emit('status_updated', { id: req.params.id, status });
  
  res.json(db.complaints[idx]);
});

// --- Smart local fallback classifier ---
const localAnalyze = (text) => {
  const t = (text || '').toLowerCase();
  let category = 'maintenance';
  let department = 'Maintenance Department';
  
  if (/light|fan|power|electric|switch|voltage|bulb|wiring|plug|circuit|current|generator|socket/.test(t)) {
    category = 'electricity'; department = 'Electrical Department';
  } else if (/water|tap|leak|pipe|drain|flood|pump|supply|tank|overflow|plumb/.test(t)) {
    category = 'water'; department = 'Water Department';
  } else if (/garbage|dirty|clean|trash|smell|dustbin|toilet|sewage|hygiene|waste|sweeping|litter/.test(t)) {
    category = 'sanitation'; department = 'Sanitation Department';
  } else if (/security|guard|threat|safe|theft|robbery|trespas|cctv|lock|key|suspicious/.test(t)) {
    category = 'security'; department = 'Security Department';
  } else if (/internet|wifi|network|computer|system|server|software|hardware|printer|it|tech/.test(t)) {
    category = 'it_support'; department = 'IT Support';
  }
  
  const priority = /urgent|burst|not working|short circuit|overflow|no water|no power|emergency|immediately/.test(t)
    ? 'HIGH' : 'NORMAL';
  
  return { Category: category, Priority: priority, Department: department, Status: 'Pending' };
};

// Transcription endpoint
app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No audio file provided' });
  }

  const filePath = req.file.path;
  const webmPath = filePath + '.webm';
  let transcriptText = '';
  
  try {
    fs.renameSync(filePath, webmPath);
    console.log('Transcribing file...');

    try {
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(webmPath),
        model: "whisper-1",
        prompt: "This is a complaint regarding public services."
      });
      transcriptText = transcription.text || '';
      console.log('Whisper result:', transcriptText);
    } catch (whisperErr) {
      console.warn('Whisper failed (quota/key issue):', whisperErr.message);
      // If Whisper fails, return empty text so frontend can use SpeechRecognition result
      if (fs.existsSync(webmPath)) fs.unlinkSync(webmPath);
      return res.json({ text: '', analysis: localAnalyze('') });
    }

    // Cleanup audio file
    if (fs.existsSync(webmPath)) fs.unlinkSync(webmPath);

    // Try Gemini analysis, fall back to local keyword classifier
    let analysisResult;
    try {
      const classifyPrompt = `You are a complaint classifier. Given the complaint below, return ONLY a valid JSON object with these exact keys:
- "Category": one of electricity, water, sanitation, maintenance, security, it_support
- "Priority": one of LOW, NORMAL, HIGH, URGENT
- "Department": the full department name

Complaint: "${transcriptText}"

Return only valid JSON, no explanation.`;
      const geminiResult = await geminiModel.generateContent(classifyPrompt);
      const rawText = geminiResult.response.text().replace(/```json|```/g, '').trim();
      analysisResult = JSON.parse(rawText);
      console.log('Gemini Analysis:', analysisResult);
    } catch (aiErr) {
      console.warn('Gemini Analysis failed, using keyword fallback:', aiErr.message);
      analysisResult = localAnalyze(transcriptText);
      console.log('Fallback Analysis:', analysisResult);
    }

    res.json({ text: transcriptText, analysis: { ...analysisResult, Status: 'Pending' } });

  } catch (error) {
    console.error('Transcription error:', error.message);
    if (fs.existsSync(webmPath)) fs.unlinkSync(webmPath);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    res.status(500).json({ error: 'Transcription failed', details: error.message });
  }
});

// --- Chatbot local fallback ---
const localChatResponse = (message) => {
  const m = (message || '').toLowerCase();
  if (/how.*submit|submit.*complaint|register.*complaint/.test(m))
    return 'To submit a complaint, click "Submit Complaint" on the home page, register/login, then fill out the complaint form describing your issue. Our system will auto-classify and route it!';
  if (/track|status|check.*complaint/.test(m))
    return 'You can track your complaint using the tracking section on the home page. Just enter your Complaint ID (e.g. CIQ-001) to see live status updates.';
  if (/login|sign in|password/.test(m))
    return 'Visit the Login page and enter your registered email and password. Admin credentials are separate and provided by the system administrator.';
  if (/register|sign up|account/.test(m))
    return 'Click "Submit Complaint" or "Register" to create an account. You only need your name, email, and a password.';
  if (/category|categori|type.*complaint/.test(m))
    return 'We handle: Electricity, Water, Sanitation, Maintenance, Security, and IT Support complaints. Our AI auto-detects the right category!';
  if (/priority|urgent/.test(m))
    return 'Priority is auto-detected from your complaint text. Words like "urgent", "emergency", or "not working" trigger HIGH priority. You can also set it manually.';
  if (/department/.test(m))
    return 'Complaints are routed to: Electrical Dept, Water Dept, Sanitation Dept, Maintenance Dept, Security Dept, or IT Support — based on your issue.';
  if (/admin/.test(m))
    return 'Admins can log in at the Admin Portal to view all complaints, update statuses, view analytics, and manage users and departments.';
  if (/real.?time|live|notification/.test(m))
    return 'Yes! Our system uses real-time WebSocket connections. You\'ll see status updates instantly without refreshing the page.';
  if (/voice|audio|speak/.test(m))
    return 'We support voice input! Click the microphone icon in the complaint form to speak your complaint — it will be transcribed automatically.';
  if (/hello|hi|hey|help/.test(m))
    return 'Hello! 👋 I\'m the ComplaintIQ Assistant. I can help you with submitting complaints, tracking status, understanding categories, and more. What do you need help with?';
  return 'I\'m here to help with the Complaint Management System! You can ask me about submitting complaints, tracking status, categories, priorities, or how the system works. 😊';
};

// Chatbot endpoint with Streaming + Real-time Context
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;
  if (!message) return res.status(400).json({ error: 'No message provided' });

  // Real-time Context Injection
  const db = getDB();
  const pendingCount = db.complaints.filter(c => c.status === 'Pending').length;
  const resolvedCount = db.complaints.filter(c => c.status === 'Resolved' || c.status === 'Closed').length;
  const totalCount = db.complaints.length;
  const ragMatches = buildRagContext(message, db);
  const ragContextText = ragMatches.length
    ? ragMatches.map((m, i) => `${i + 1}. [${m.source}] ${m.text}`).join('\n')
    : 'No relevant retrieved context found.';

  const systemPrompt = `You are ComplaintIQ Assistant, a helpful and friendly support chatbot for the ComplaintIQ Complaint Management System. Your role is to help users understand how to:
- Submit complaints (electricity, water, sanitation, maintenance, security, IT support)
- Track complaint status using a Complaint ID (format: CIQ-XXX)
- Understand priority levels (LOW, NORMAL, HIGH, URGENT)
- Navigate the dashboard and admin portal
- Use voice input for complaints
- Understand how AI auto-categorizes and routes complaints to departments

REAL-TIME SYSTEM STATS:
- Total complaints in system: ${totalCount}
- Pending complaints: ${pendingCount}
- Resolved/Completed complaints: ${resolvedCount}

RETRIEVED CONTEXT (RAG):
${ragContextText}

Rules:
- Prefer facts from RETRIEVED CONTEXT when relevant.
- If the answer is not in retrieved context, say that clearly and give best-effort guidance.
- Never invent complaint IDs or statuses.
- Keep responses concise, friendly, and helpful. If asked about something unrelated, politely redirect.`;

  // Build Gemini chat history
  const geminiHistory = [];
  if (Array.isArray(history)) {
    const recent = history.slice(-8);
    for (const msg of recent) {
      if (msg.role === 'user' || msg.role === 'assistant') {
        geminiHistory.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        });
      }
    }
  }

  // Set headers for streaming
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Transfer-Encoding', 'chunked');

  try {
    const chat = geminiModel.startChat({
      history: geminiHistory,
      generationConfig: { maxOutputTokens: 600, temperature: 0.7 },
      systemInstruction: systemPrompt
    });

    const result = await chat.sendMessageStream(message);
    
    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      res.write(chunkText);
    }
    
    res.end();
  } catch (err) {
    console.warn('Gemini streaming failed, using local fallback:', err.message);
    // If streaming fails early, send the local response as a single chunk
    const fallback = localChatResponse(message);
    res.write(fallback);
    res.end();
  }
});

// Translation endpoint — translate any language to English for AI processing
app.post('/api/translate', async (req, res) => {
  const { text, sourceLang } = req.body;
  if (!text || !text.trim()) return res.json({ translated: text, skipped: true });

  // If already English, skip
  if (sourceLang === 'en' || sourceLang === 'English') {
    return res.json({ translated: text, skipped: true });
  }

  try {
    const prompt = `Translate the following text to English. Return ONLY the translated text with no explanation, no quotes, no markdown.

Original text (${sourceLang || 'unknown language'}): "${text}"`;

    const result = await geminiModel.generateContent(prompt);
    const translated = result.response.text().trim();
    console.log(`[Translate] ${sourceLang} → EN: "${translated}"`);
    res.json({ translated, original: text, sourceLang });
  } catch (err) {
    console.warn('Translation failed, using original:', err.message);
    res.json({ translated: text, error: err.message });
  }
});

// Optional: debug/search endpoint for RAG retrieval
app.get('/api/rag/search', (req, res) => {
  const q = (req.query.q || '').toString();
  if (!q) return res.status(400).json({ error: 'Query param q is required' });
  const db = getDB();
  const matches = buildRagContext(q, db);
  res.json({ query: q, matches });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected'));
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
