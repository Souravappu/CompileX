# 🧠 Online AI-Powered Multi-Language Compiler (CompileX)

### **Project Overview**

The **Online AI-Powered Multi-Language Compiler** is a web-based platform that allows programmers to write, compile, debug, and execute code in multiple programming languages including **JavaScript, Python, C, C++, and TypeScript**.
Unlike traditional online compilers, this project focuses on **real-time AI-driven assistance**, **error explanation**, **performance insights**, and **intelligent suggestions**, making it an all-in-one platform for both **learning and professional coding practice**.

---

## 🚀 Objectives

1. Build a **full-featured online compiler** from scratch using **React and TypeScript**.
2. Support multiple programming languages with **sandboxed execution**.
3. Implement **AI-powered debugging** and **theory clarification** to assist developers interactively.
4. Design a **clean, modular, and scalable architecture** with focus on performance and security.
5. Address and resolve **limitations** found in existing compilers such as:
   * Slow execution or timeouts.
   * Lack of personalization or context-based help.
   * Poor UI/UX for multi-language handling.
   * No AI-based guidance for beginners.

---

## ⚙️ Technical Stack

| Layer               | Technology                                     |
| ------------------- | ---------------------------------------------- |
| **Frontend**        | React, TypeScript, Tailwind CSS, Monaco Editor |
| **Backend**         | Node.js, Express, Docker                       |
| **Database**        | MongoDB / PostgreSQL                           |
| **AI Integration**  | OpenAI API / Gemini / LangChain                |
| **Authentication**  | JWT + OAuth (Google/GitHub Login)              |
| **Deployment**      | AWS / Vercel / Render + Docker                 |

---

## 🧱 Development Phases

| Phase       | Task                 | Description                                                |
| ----------- | -------------------- | ---------------------------------------------------------- |
| **Phase 1** | Setup & Architecture | Initialize React + Node environment, plan folder structure |
| **Phase 2** | Basic Compiler       | Implement API for code execution (JS, Python, C++)         |
| **Phase 3** | AI Debugger          | Integrate AI API for code explanation and debugging        |
| **Phase 4** | UI Enhancements      | Add Monaco editor, themes, and responsive layout           |
| **Phase 5** | Advanced Features    | Add analytics, versioning, and collaborative editor        |
| **Phase 6** | Deployment & Testing | Host backend and frontend, run security checks             |

---

## 📦 Getting Started

### Prerequisites
- Node.js (18+)
- Docker and Docker Compose
- MongoDB (or PostgreSQL)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd CompileX
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd client
   npm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd ../server
   npm install
   ```

4. **Set up Environment Variables**
   - Copy `.env.example` to `.env` in both `client` and `server` directories
   - Fill in your API keys and configuration

5. **Start Development Servers**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev

   # Terminal 2 - Frontend
   cd client
   npm run dev
   ```

---

## 🔒 Security Measures

* Code runs in **isolated Docker containers**.
* Time and memory limits per execution.
* No external network access during code execution.
* Input sanitization and output escaping.
* Encrypted communication (HTTPS + JWT).

---

## 🧠 Future Enhancements

* Integrate **AI code reviewer** for style and best practices.
* Support **cloud file storage** and **GitHub sync**.
* Add **voice-based AI assistant** for hands-free coding.
* Implement **real-time contest mode** for coding battles.
* Create **mobile and desktop apps** (using Electron + React Native).

---

## 📄 License

MIT License

