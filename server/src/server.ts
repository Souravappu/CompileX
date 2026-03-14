import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import session from 'express-session';
import passport from 'passport';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { WebSocketServer } from 'ws';
// y-websocket server helper (CJS build)
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { setupWSConnection } = require('y-websocket/bin/utils');
import { connectDB } from './config/database';
import authRoutes from './routes/auth';
import executeRoutes from './routes/execute';
import aiRoutes from './routes/ai';
import interviewRoutes from './routes/interview';
import collaborationRoutes from './routes/collaboration';
import gamificationRoutes from './routes/gamification';
import { SocketService } from './services/socketService';
import './config/passport';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  },
});
const wss = new WebSocketServer({ noServer: true });

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session for OAuth (minimal, just for passport)
app.use(session({
  secret: process.env.SESSION_SECRET || process.env.JWT_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
}));

app.use(passport.initialize());
app.use(passport.session());

// Database connection
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/execute', executeRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/collaboration', collaborationRoutes);
app.use('/api/gamification', gamificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CompileX API is running' });
});

// Socket.IO for real-time features
const socketService = new SocketService(io);

// Yjs WebSocket server for CRDT collaboration (feature-flagged client)
httpServer.on('upgrade', (request, socket, head) => {
  if (request.url && request.url.startsWith('/collab-crdt')) {
    wss.handleUpgrade(request, socket, head, (ws) => {
      setupWSConnection(ws, request, { gc: true });
    });
  } else {
    socket.destroy();
  }
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 MongoDB: Connected`);
  if (process.env.GOOGLE_API_KEY) {
    console.log(`🤖 AI Service: Enabled (Google Gemini)`);
  } else if (process.env.OPENAI_API_KEY) {
    console.log(`🤖 AI Service: Enabled (OpenAI)`);
  } else {
    console.log(`⚠️  AI Service: Disabled (No API key set)`);
    console.log(`   Add GOOGLE_API_KEY or OPENAI_API_KEY to enable AI features.`);
    console.log(`   Compiler features will work without AI assistance.`);
  }
});

export { io };

