# Ollama AI UI

A Gemini-inspired React frontend for the **Spring AI + Ollama** backend.

## Features

| Feature | Endpoint |
|---------|----------|
| 💬 Multi-turn Chat | `POST /api/ai/chat` |
| 📝 Summarize | `POST /api/ai/summarize` |
| 🌐 Translate | `POST /api/ai/translate` |
| 💡 Sentiment Analysis | `POST /api/ai/sentiment` |
| 🔍 Code Review | `POST /api/ai/code-review` |

## Prerequisites

- Node.js 14+
- Spring AI Ollama backend running on `http://localhost:8080`

## Setup

```bash
# Install dependencies
npm install

# (Optional) configure backend URL
cp .env.example .env
# Edit .env → REACT_APP_API_URL=http://localhost:8080

# Start dev server
npm start
```

App opens at `http://localhost:3000`.

## Project Structure

```
src/
├── components/
│   ├── Sidebar.jsx / .css       # Left navigation
│   ├── MessageBubble.jsx / .css # Chat messages
│   └── ResultCard.jsx / .css    # Tool output card
├── pages/
│   ├── ChatPage.jsx / .css      # Multi-turn chat
│   ├── SummarizePage.jsx        # Text summarizer
│   ├── TranslatePage.jsx        # Translator
│   ├── SentimentPage.jsx / .css # Sentiment analysis
│   ├── CodeReviewPage.jsx       # Code reviewer
│   └── ToolPage.css             # Shared tool styles
├── services/
│   └── api.js                   # All API calls
├── styles/
│   └── global.css               # Design tokens & base
├── App.jsx / .css               # Shell & routing
└── index.js                     # Entry point
```

## Build for Production

```bash
npm run build
```
Outputs to `build/`.
