# 🎬 YouTube Summarizer

A cross-platform application (Web, iOS, and Android) that accepts a YouTube video URL, extracts its transcript, and generates a structured, concise text summary using Large Language Models (LLMs).

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Deployment Guidelines](#deployment-guidelines)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Features
- **URL Parsing & Validation**: Supports standard YouTube URLs, shortened `youtu.be` links, Shorts, and embed formats
- **Transcript Extraction**: Fetches native captions and auto-generated subtitles with fallback to Whisper API
- **AI-Powered Summarization**: Uses GPT-4o-mini or Claude 3.5 Sonnet for intelligent content summarization
- **Smart Chunking**: Map-Reduce and Refine strategies for handling long-form videos (1+ hours)
- **Structured Output**: Overview, key takeaways, timestamped highlights, and full summary

### User Interface
- Clean input field with instant URL validation
- Split view with embedded YouTube player and generated summary
- Action buttons: Copy Summary, Share, Export options
- Local history synchronization for quick reference
- Responsive design for Web, iOS, and Android

### Technical Highlights
- **Context Window Handling**: Efficiently processes videos exceeding token limits
- **Loading States**: Smooth spinners and progress indicators during AI generation
- **Code Modularity**: Clean separation between transcription, LLM orchestration, and UI components

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │     Web     │  │   iOS App   │  │ Android App │              │
│  │  (React)    │  │ (React Nat.)│  │(React Nat.) │              │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘              │
│         │                │                │                      │
│         └────────────────┼────────────────┘                      │
│                          │                                       │
└──────────────────────────┼───────────────────────────────────────┘
                           │ HTTP/REST
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                       API Gateway                                │
│                    (FastAPI Backend)                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    API Routes                             │   │
│  │  POST /api/summarize  |  GET /api/transcript  |  Health   │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│   Transcript  │  │Summarization  │  │    Utils      │
│    Service    │  │   Service     │  │               │
│               │  │               │  │ - URL Validator│
│ - YouTube API │  │ - LangChain   │  │ - Text Split  │
│ - youtube-    │  │ - Map-Reduce  │  │ - Formatters  │
│   transcript  │  │ - Refine      │  │               │
│ - Whisper     │  │ - Prompt Eng. │  │               │
└───────────────┘  └───────────────┘  └───────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                      External Services                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │   YouTube   │  │   OpenAI    │  │  Anthropic  │              │
│  │  Transcripts│  │   GPT-4o    │  │   Claude    │              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
└─────────────────────────────────────────────────────────────────┘
```

## 🛠️ Tech Stack

### Frontend (Web & Mobile)
- **Framework**: React Native with Expo SDK 50 + Pure HTML/CSS/JS Web Interface
- **Navigation**: Expo Router
- **State Management**: React Hooks (useState, useCallback)
- **Storage**: AsyncStorage for local caching, localStorage for web
- **Styling**: StyleSheet (React Native), CSS3 (Web)
- **Markdown Rendering**: react-native-markdown-display
- **YouTube Player**: react-native-youtube-iframe, YouTube Embed API (Web)

### Backend
- **Framework**: Python FastAPI
- **ASGI Server**: Uvicorn
- **Validation**: Pydantic v2

### AI Orchestration
- **Framework**: LangChain
- **LLM Providers**: 
  - OpenAI GPT-4o-mini (default)
  - Anthropic Claude 3.5 Sonnet
- **Text Processing**: RecursiveCharacterTextSplitter

### Transcript Extraction
- **Primary**: youtube-transcript-api
- **Fallback**: OpenAI Whisper (configurable)

## 📦 Prerequisites

### Required Software

| Component | Version | Installation |
|-----------|---------|--------------|
| Node.js | v18.x or v20.x | [Download](https://nodejs.org/) |
| Python | 3.10 - 3.11 | [Download](https://python.org/) |
| npm/yarn | Latest | Comes with Node.js |
| Expo CLI | Latest | `npm install -g expo-cli` |

### API Keys Required

- **OpenAI API Key** (for GPT models) OR **Anthropic API Key** (for Claude)
- Optional: YouTube Data API v3 key (for enhanced features)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/youtube-summarizer.git
cd youtube-summarizer
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment template
cp .env.example .env

# Edit .env and add your API keys
nano .env  # or use your preferred editor
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Edit .env.local if needed (defaults work for local development)
```

### 4. Configure Environment Variables

See [Environment Variables Guide](#environment-variables) below.

## 🔐 Environment Variables

### Backend (.env)

```bash
# ===========================================
# LLM Provider Configuration
# ===========================================
# Choose one: 'openai' or 'anthropic'
LLM_PROVIDER=openai

# OpenAI API Key (required if LLM_PROVIDER=openai)
OPENAI_API_KEY=sk-your-openai-api-key-here

# Anthropic API Key (required if LLM_PROVIDER=anthropic)
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here

# ===========================================
# Server Configuration
# ===========================================
HOST=0.0.0.0
PORT=8000
DEBUG=true

# ===========================================
# CORS Configuration
# ===========================================
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080,http://localhost:19006
```

### Frontend (.env.local)

```bash
# Backend API URL
EXPO_PUBLIC_API_URL=http://localhost:8000

# Optional: Feature flags
EXPO_PUBLIC_ENABLE_HISTORY=true
EXPO_PUBLIC_ENABLE_SHARE=true
```

## ▶️ Running the Application

### Start Backend Server

```bash
cd backend
source venv/bin/activate  # Activate virtual environment
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- **Base URL**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/api/health

### Start Frontend (Web - Standalone HTML Page)

```bash
cd web
python server.py
```

Access the web app at: http://localhost:3000/index.html

The standalone web page will automatically open in your browser. It features:
- Modern, responsive UI with gradient background
- Real-time progress indicators during summarization
- Embedded YouTube player with timestamp navigation
- Copy, export (TXT/PDF), and history management features
- Local storage for persistent history

### Start Frontend (Web - Expo)

Alternatively, you can use the Expo-based web interface:

```bash
cd frontend
npm run web
```

Access the web app at: http://localhost:19006

### Start Frontend (Mobile Emulator)

#### iOS Simulator (macOS only)
```bash
cd frontend
npm run ios
```

#### Android Emulator
```bash
cd frontend
npm run android
```

#### Physical Device (Expo Go)
1. Install Expo Go on your iOS/Android device
2. Scan the QR code displayed in terminal
3. App will load on your device

### Development Mode

For hot-reloading during development:

```bash
# Terminal 1 - Backend
cd backend && source venv/bin/activate && uvicorn main:app --reload

# Terminal 2 - Frontend
cd frontend && npm start
```

## 🚢 Deployment Guidelines

### Backend Deployment

#### Option 1: Docker

```bash
cd backend

# Build Docker image
docker build -t youtube-summarizer-backend .

# Run container
docker run -d \
  -p 8000:8000 \
  --env-file .env \
  --name yt-summarizer-api \
  youtube-summarizer-backend
```

#### Option 2: Render/Railway

1. Push code to GitHub
2. Connect repository to Render/Railway
3. Set environment variables in dashboard
4. Deploy (automatic on push)

Build Command:
```bash
pip install -r requirements.txt
```

Start Command:
```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```

#### Option 3: AWS ECS/Fargate

```bash
# Build and push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
docker tag youtube-summarizer-backend:latest <account>.dkr.ecr.us-east-1.amazonaws.com/youtube-summarizer:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/youtube-summarizer:latest
```

### Frontend Deployment

#### Web (Vercel)

```bash
cd frontend

# Build for production
npm run build:web

# Deploy to Vercel
vercel deploy --prod
```

#### Mobile (Expo Application Services - EAS)

```bash
cd frontend

# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

#### Progressive Web App (PWA)

The app supports PWA deployment:

```bash
cd frontend
npm run build:web

# Serve static files from web-build/ directory
```

## 📡 API Reference

### Endpoints

#### POST /api/summarize

Generate a summary for a YouTube video.

**Request Body:**
```json
{
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "language": "en",
  "summary_length": "medium"
}
```

**Response:**
```json
{
  "video_id": "dQw4w9WgXcQ",
  "title": "Video Title",
  "overview": "Brief overview...",
  "key_takeaways": ["Point 1", "Point 2", "Point 3"],
  "timestamps": [
    {"timestamp": "01:23", "text": "Key moment", "seconds": 83}
  ],
  "full_summary": "Complete summary text...",
  "duration": "10:32",
  "language": "en"
}
```

#### GET /api/video/{video_id}/transcript

Get raw transcript for a video.

**Response:**
```json
{
  "video_id": "dQw4w9WgXcQ",
  "text": "Full transcript text...",
  "segments": [{"text": "...", "start": 0, "duration": 5}],
  "language": "en",
  "duration": "10:32",
  "word_count": 1500
}
```

#### GET /api/health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "services": {
    "transcript_extraction": "available",
    "summarization": "available"
  }
}
```

## 📁 Project Structure

```
youtube-summarizer/
├── backend/
│   ├── app/
│   │   ├── api/           # API route handlers
│   │   ├── services/      # Business logic
│   │   │   ├── transcript_service.py
│   │   │   └── summarization_service.py
│   │   ├── models/        # Pydantic models
│   │   └── utils/         # Utilities
│   │       └── url_validator.py
│   ├── tests/             # Test files
│   ├── main.py            # FastAPI entry point
│   ├── requirements.txt   # Python dependencies
│   ├── .env.example       # Environment template
│   └── Dockerfile         # Container config
│
├── frontend/              # React Native (Expo) mobile app
│   ├── app/               # Expo Router pages
│   │   ├── _layout.tsx
│   │   └── index.tsx
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   │   ├── UrlInput.tsx
│   │   │   ├── SummaryView.tsx
│   │   │   └── LoadingSpinner.tsx
│   │   ├── screens/       # Screen components
│   │   ├── services/      # API & storage services
│   │   ├── hooks/         # Custom React hooks
│   │   └── utils/         # Utility functions
│   ├── assets/            # Images, fonts, etc.
│   ├── package.json       # Node dependencies
│   ├── app.json           # Expo configuration
│   └── tsconfig.json      # TypeScript config
│
├── web/                   # Standalone HTML/CSS/JS web interface
│   ├── index.html         # Main web page with embedded styles and scripts
│   └── server.py          # Simple Python HTTP server for local development
│
├── docs/                  # Documentation
├── .gitignore             # Git ignore rules
└── README.md              # This file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style
- Write tests for new features
- Update documentation as needed
- Use meaningful commit messages

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- YouTube Transcript API by @jdepoix
- LangChain framework
- Expo team for React Native tooling
- OpenAI and Anthropic for LLM APIs

---

**Built with ❤️ by Your Team**

For questions or support, please open an issue on GitHub.
