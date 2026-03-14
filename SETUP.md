# 🚀 CompileX Setup Guide

This guide will help you set up and run the CompileX project on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **Docker** - [Download](https://www.docker.com/get-started)
- **Docker Compose** - Usually comes with Docker Desktop
- **MongoDB** (or use Docker Compose) - [Download](https://www.mongodb.com/try/download/community)
- **Git** - [Download](https://git-scm.com/)

## Step 1: Clone and Install Dependencies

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

## Step 2: Environment Variables Setup

### Frontend (.env)
Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### Backend (.env)
Create a `.env` file in the `server` directory:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/compilex

# JWT Secret (Change this in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# OpenAI API Key (Optional - for AI features)
OPENAI_API_KEY=your-openai-api-key-here
```

> **Note:** Get your OpenAI API key from [OpenAI Platform](https://platform.openai.com/api-keys)

## Step 3: Start MongoDB

You have two options:

### Option A: Using Docker Compose (Recommended)
```bash
cd docker
docker-compose up -d
```

### Option B: Using Local MongoDB
Make sure MongoDB is running on your system:
```bash
# On macOS/Linux
brew services start mongodb-community

# On Windows
# Start MongoDB from Services or use MongoDB Compass
```

## Step 4: Start the Development Servers

### Terminal 1 - Backend Server
```bash
cd server
npm run dev
```

The backend should start on `http://localhost:5000`

### Terminal 2 - Frontend Server
```bash
cd client
npm run dev
```

The frontend should start on `http://localhost:3000`

## Step 5: Verify Installation

1. Open your browser and navigate to `http://localhost:3000`
2. You should see the CompileX homepage
3. Click "Start Coding" to go to the editor
4. Try running a simple code snippet

## Troubleshooting

### Docker Issues
- Make sure Docker Desktop is running
- Check if ports 27017 (MongoDB) are available
- Try: `docker ps` to see running containers

### Port Conflicts
- If port 3000 or 5000 is already in use, change them in:
  - Frontend: `client/vite.config.ts` (server.port)
  - Backend: `server/.env` (PORT)

### MongoDB Connection Error
- Verify MongoDB is running: `docker ps` or check MongoDB service
- Check connection string in `server/.env`
- Try connecting with MongoDB Compass

### Module Not Found Errors
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again in both `client` and `server` directories

## Development Workflow

1. **Frontend changes**: Edit files in `client/src/` - Vite will hot-reload
2. **Backend changes**: Edit files in `server/src/` - tsx will watch and restart
3. **Database changes**: Models are in `server/src/models/`

## Next Steps

- Set up your OpenAI API key for AI features
- Customize the UI themes
- Add more language support
- Implement additional features from your roadmap

## Production Deployment

For production deployment:
1. Build frontend: `cd client && npm run build`
2. Build backend: `cd server && npm run build`
3. Set proper environment variables
4. Use a production-grade database (MongoDB Atlas, etc.)
5. Set up proper security measures (HTTPS, firewall, etc.)

Happy coding! 🎉

