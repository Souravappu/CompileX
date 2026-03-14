# 📚 CompileX Project Documentation

## 1. Project Overview

**CompileX** is an ambitious, AI-powered multi-language online compiler platform designed to be much more than just a typical code editor. It aims to provide sandboxed code execution, AI debugging, collaborative editing, and interactive learning features all in one place. Unlike traditional online compilers, CompileX focuses on real-time AI-driven assistance, error explanation, performance insights, and intelligent suggestions, making it an all-in-one platform for both learning and professional coding practice.

## 2. Features

### Core Features
- **Multi-Language Support**: Execute code in modern languages including JavaScript, Python, C, C++, and TypeScript.
- **Sandboxed Execution**: Secure and isolated code execution using Docker containers with time and memory limits.
- **AI-Powered Assistance**: Code analysis, error explanation, and chat-based debugging with AI integrations.
- **Integrated Editor**: A highly customizable Monaco Editor with syntax highlighting and language selection.

### Unique & Standout Features
- **Code Execution Visualizer & Step Tracer**: Step-by-step execution visualization, variable state tracking, and call stack visualization.
- **AI Interviewer Mode**: Interactive voice/text-based mock interviews with AI.
- **Gamification**: Badges, leaderboards, daily challenges, and XP for continuous learning.
- **Code-to-Diagram Generator**: Translates code structure into flowcharts or UML diagrams.
- **Smart Code Translation**: AI-powered logic-preserving translations between programming languages.

## 3. Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Monaco Editor, Zustand (State Management), React Router.
- **Backend**: Node.js, Express, TypeScript, Socket.io (for real-time features like collaborative editing).
- **Database**: MongoDB (via Mongoose).
- **AI Integration**: OpenAI API / Gemini / LangChain.
- **Execution Engine**: Docker (for sandboxed code execution).
- **Authentication**: JWT + bcrypt.

## 4. Environment Variables

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### Backend (`server/.env`)
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/compilex

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key

# OpenAI API Key (For AI features)
OPENAI_API_KEY=your-openai-api-key-here
```

## 5. Installation

### Prerequisites
- Node.js (v18+)
- Docker and Docker Compose
- MongoDB (Local or Docker)

### Step-by-Step Guide
1. **Clone the Repository**
   ```bash
   git clone <your-repo-url>
   cd CompileX
   ```

2. **Install Dependencies**
   ```bash
   # Navigate to the project directory
   cd CompileX

   # Install frontend dependencies
   cd client
   npm install

   # Install backend dependencies
   cd ../server
   npm install
   ```

3. **Configure Environment Variables**
   Set up the `.env` variables as detailed in the *Environment Variables* section for both the `client` and `server`.

4. **Start MongoDB via Docker**
   ```bash
   cd docker
   docker-compose up -d
   ```

5. **Start the Development Servers**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev

   # Terminal 2 - Frontend
   cd client
   npm run dev
   ```

## 6. Folder Structure

```text
CompileX/
├── client/              # React + TypeScript Frontend
│   ├── public/          # Static assets
│   └── src/
│       ├── components/  # React components (editor, layout, visualizer)
│       ├── pages/       # React pages (Home, Editor, Dashboard, Auth)
│       ├── services/    # API Services (authService, codeService, aiService)
│       ├── hooks/       # Custom React hooks
│       └── store/       # Zustand state management
├── server/              # Node.js + Express Backend
│   ├── src/
│   │   ├── controllers/ # Logic handlers
│   │   ├── models/      # MongoDB Schema definitions
│   │   ├── routes/      # Express API Routes
│   │   └── services/    # Business rules (dockerService, aiService)
├── docker/              # Docker execution environment config
├── PROJECT_DOCUMENTATION.md # This comprehensive guide
└── README.md            # Brief project introduction
```

## 7. API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate user and receive JWT

### Code Execution
- `POST /api/execute` - Accepts code string and language; securely runs code inside an isolated Docker container (Requires Auth)

### AI Services
- `POST /api/ai/chat` - Chat interface with AI for general coding help (Requires Auth)
- `POST /api/ai/analyze` - Request detailed code analysis, style review, and best practice suggestions (Requires Auth)
- `POST /api/ai/explain-error` - Generate natural language explanations of stack traces and errors (Requires Auth)

## 8. Screenshots

> *Note: Placeholders for screenshots once the UI is finalized.*
> - `[Insert Homepage Screenshot here]`
> - `[Insert Code Editor & Visualizer Screenshot here]`
> - `[Insert AI Assistant Dashboard here]`
> - `[Insert AI Interviewer Mode Screenshot here]`

## 9. Future Improvements

1. **Production Deployment:** Hosting backend and frontend on cloud platforms like AWS, Vercel, or Render with robust CI/CD pipelines.
2. **Real-Time Contests & Leaderboards:** Hosting coding battles, team challenges, and real-time multiplayer coding competitions.
3. **Advanced AI Integrations:** Further refining the Voice AI Interviewer for hands-free mock interviews and session replays.
4. **Cloud Storage / Syncing:** Enabling seamless project syncing direct to personal GitHub repositories.
5. **Cross-Platform Apps:** Using Electron to package the platform as a native desktop app, and React Native for a companion mobile app.
