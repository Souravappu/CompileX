# 🚀 Quick Start Guide for CompileX

Follow these steps to start the application:

## Prerequisites Check

Make sure you have installed:
- ✅ **Node.js** (v18 or higher) - Check with: `node --version`
- ✅ **MongoDB** - Either locally or via Docker
- ⚠️ **Docker** (Optional but recommended for code execution)

## Step 1: Install Dependencies

### Install Frontend Dependencies
```powershell
cd client
npm install
```

### Install Backend Dependencies
```powershell
cd ..\server
npm install
```

## Step 2: Set Up Environment Variables

### Frontend (.env file)
Create a file named `.env` in the `client` directory:
```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### Backend (.env file)
Create a file named `.env` in the `server` directory:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/compilex
JWT_SECRET=your-super-secret-jwt-key-change-in-production
OPENAI_API_KEY=your-openai-api-key-here
GOOGLE_API_KEY=your-google-api-key-here
```

> **Note:** You can skip the API keys if you don't need AI features immediately. The code execution will still work.

## Step 3: Start MongoDB

You have two options:

### Option A: Using Docker (Recommended)
```powershell
cd docker
docker-compose up -d
```

### Option B: Using Local MongoDB
Make sure MongoDB service is running on your system. If you installed MongoDB locally, it should start automatically.

## Step 4: Start the Application

You need **TWO terminals** open:

### Terminal 1 - Backend Server
```powershell
cd server
npm run dev
```

You should see:
```
🚀 Server running on port 5000
📝 MongoDB: Connected
```

### Terminal 2 - Frontend Server
```powershell
cd client
npm run dev
```

You should see:
```
VITE v5.x.x ready in xxx ms
➜  Local:   http://localhost:5173/
```

## Step 5: Open in Browser

Open your browser and navigate to:
**http://localhost:5173**

You should see the CompileX homepage!

## Features to Try

1. **Code Editor** (`/editor`) - Write and execute code in multiple languages
2. **Interview Practice** (`/interview`) - Practice coding interview problems with session persistence
3. **Dashboard** (`/dashboard`) - View your statistics
4. **History** (`/history`) - View your code execution history

## Troubleshooting

### Port Already in Use
- Change the frontend port in `client/vite.config.ts`
- Change the backend port in `server/.env`

### MongoDB Connection Error
- Make sure MongoDB is running: `docker ps` (if using Docker)
- Check the connection string in `server/.env`
- Try: `mongodb://127.0.0.1:27017/compilex`

### Module Not Found
- Delete `node_modules` folder
- Delete `package-lock.json`
- Run `npm install` again

### Docker Issues
- Make sure Docker Desktop is running
- Check if port 27017 is available
- Try restarting Docker

## Need Help?

Check the detailed setup guide in `SETUP.md` for more information.

