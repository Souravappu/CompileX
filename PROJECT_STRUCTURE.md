# 📁 CompileX Project Structure

This document outlines the complete structure of the CompileX project.

## Root Directory

```
CompileX/
├── client/              # React + TypeScript Frontend
├── server/              # Node.js + Express Backend
├── docker/              # Docker configurations
├── README.md           # Main project documentation
├── SETUP.md            # Setup instructions
├── PROJECT_STRUCTURE.md # This file
└── .gitignore          # Git ignore rules
```

## Frontend (client/)

```
client/
├── public/             # Static assets
├── src/
│   ├── components/    # React components
│   │   ├── editor/    # Code editor components
│   │   │   ├── CodeEditor.tsx      # Monaco editor wrapper
│   │   │   ├── LanguageSelector.tsx # Language dropdown
│   │   │   ├── RunButton.tsx       # Execute code button
│   │   │   ├── OutputPanel.tsx     # Output/error display
│   │   │   └── AIAssistant.tsx     # AI chat interface
│   │   └── layout/    # Layout components
│   │       ├── Layout.tsx   # Main layout wrapper
│   │       ├── Navbar.tsx   # Top navigation
│   │       └── Sidebar.tsx  # Side navigation
│   ├── pages/         # Page components
│   │   ├── Home.tsx          # Landing page
│   │   ├── Editor.tsx        # Main code editor page
│   │   ├── Dashboard.tsx     # User dashboard
│   │   └── auth/             # Authentication pages
│   │       ├── Login.tsx     # Login page
│   │       └── Signup.tsx    # Signup page
│   ├── services/      # API services
│   │   ├── api.ts           # Axios instance
│   │   ├── authService.ts   # Auth API calls
│   │   ├── codeService.ts   # Code execution API
│   │   └── aiService.ts      # AI API calls
│   ├── store/         # State management
│   │   └── authStore.ts     # Zustand auth store
│   ├── hooks/         # Custom React hooks
│   │   └── useTheme.ts      # Theme toggle hook
│   ├── App.tsx        # Root component
│   ├── main.tsx       # Entry point
│   └── index.css      # Global styles
├── index.html         # HTML template
├── package.json       # Dependencies
├── tsconfig.json      # TypeScript config
├── vite.config.ts     # Vite configuration
├── tailwind.config.js # Tailwind CSS config
└── postcss.config.js  # PostCSS config
```

## Backend (server/)

```
server/
├── src/
│   ├── config/        # Configuration files
│   │   └── database.ts        # MongoDB connection
│   ├── models/        # Database models
│   │   ├── User.ts           # User model
│   │   └── CodeExecution.ts  # Code execution history
│   ├── routes/        # API routes
│   │   ├── auth.ts           # Authentication routes
│   │   ├── execute.ts        # Code execution routes
│   │   └── ai.ts             # AI service routes
│   ├── controllers/   # Route handlers
│   │   ├── auth.ts           # Auth controller
│   │   ├── execute.ts        # Execution controller
│   │   └── ai.ts             # AI controller
│   ├── services/      # Business logic
│   │   ├── dockerService.ts  # Docker code execution
│   │   └── aiService.ts      # OpenAI integration
│   ├── middleware/    # Express middleware
│   │   └── auth.ts           # JWT authentication
│   └── server.ts      # Express server setup
├── package.json       # Dependencies
└── tsconfig.json      # TypeScript config
```

## Docker (docker/)

```
docker/
├── docker-compose.yml    # MongoDB container setup
└── Dockerfile.server     # Backend Docker image
```

## Key Features by Component

### Frontend Components

- **CodeEditor**: Monaco Editor integration with syntax highlighting
- **LanguageSelector**: Switch between supported languages
- **RunButton**: Execute code with loading states
- **OutputPanel**: Display code output and errors
- **AIAssistant**: Chat interface for AI-powered help
- **Navbar**: Top navigation with theme toggle
- **Sidebar**: Side navigation menu

### Backend Services

- **dockerService**: Executes code in isolated Docker containers
- **aiService**: Integrates with OpenAI for AI assistance
- **authMiddleware**: JWT token validation

### Database Models

- **User**: Stores user accounts and credentials
- **CodeExecution**: Tracks code execution history

## Technology Stack

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Monaco Editor
- Zustand (state management)
- React Router
- Axios
- Socket.io Client

### Backend
- Node.js
- Express
- TypeScript
- MongoDB (Mongoose)
- Docker (for code execution)
- OpenAI API
- Socket.io
- JWT (authentication)

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### Backend (.env)
```
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/compilex
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-key
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Code Execution
- `POST /api/execute` - Execute code (requires auth)

### AI Services
- `POST /api/ai/chat` - Chat with AI (requires auth)
- `POST /api/ai/analyze` - Analyze code (requires auth)
- `POST /api/ai/explain-error` - Explain errors (requires auth)

## Supported Languages

- JavaScript
- TypeScript
- Python
- C
- C++

## Security Features

- JWT-based authentication
- Docker container isolation for code execution
- Memory and time limits on execution
- No network access during execution
- Input sanitization
- Password hashing with bcrypt

