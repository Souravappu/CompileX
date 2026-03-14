# 🚀 How to Start CompileX

Everything is set up! Here's how to start the application:

## ✅ Prerequisites Status
- ✓ Dependencies installed
- ✓ Server .env configured
- ✓ Client .env created

## 🚀 Starting the Application

**You need TWO terminal windows open:**

### Terminal 1 - Start Backend Server

```powershell
cd server
npm run dev
```

You should see:
```
🚀 Server running on port 5000
📝 MongoDB: Connected
🤖 AI Service: Enabled
```

### Terminal 2 - Start Frontend Server

```powershell
cd client
npm run dev
```

You should see:
```
VITE v5.x.x ready in xxx ms
➜  Local:   http://localhost:5173/
```

## 🌐 Open in Browser

Once both servers are running, open your browser and navigate to:

**http://localhost:5173**

## ✨ What You Can Do

1. **Home** (`/`) - Landing page
2. **Editor** (`/editor`) - Write and execute code in multiple languages
3. **Interview Practice** (`/interview`) - NEW! Practice coding interview problems with:
   - Session persistence (your work is saved automatically)
   - Timer tracking
   - Auto-save every 10 seconds
   - Multiple coding problems
4. **Dashboard** (`/dashboard`) - View your statistics
5. **History** (`/history`) - View code execution history

## 🐛 Troubleshooting

### Backend won't start?
- Make sure MongoDB is running
- Check if port 5000 is available
- Verify `.env` file exists in `server/` directory

### Frontend won't start?
- Check if port 5173 is available
- Verify `.env` file exists in `client/` directory

### MongoDB connection error?
- Start MongoDB: `docker-compose up -d` (in `docker/` folder)
- Or ensure local MongoDB service is running

### Port already in use?
- Frontend: Edit `client/vite.config.ts` to change port
- Backend: Edit `server/.env` PORT variable

## 📝 Note

- The Interview Practice feature works even without login (uses localStorage)
- Code execution works without Docker, but Docker is recommended for better isolation
- AI features require API keys in `server/.env` (optional)

---

**Ready to code! 🎉**

