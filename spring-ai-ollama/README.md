# Spring AI + Ollama

Simple Spring Boot 3 AI application using Ollama — no JWT, no database.

## Requirements

- Java 17+
- Maven 3.8+
- [Ollama](https://ollama.ai) running locally

## Quick Start

### 1. Install and start Ollama

```bash
# Install Ollama (macOS/Linux)
curl -fsSL https://ollama.ai/install.sh | sh

# Pull the model
ollama pull llama3

# Ollama runs automatically on http://localhost:11434
```

### 2. Run the application

```bash
mvn spring-boot:run
```

Or with a custom model:

```bash
OLLAMA_MODEL=mistral mvn spring-boot:run
```

### 3. Open Swagger UI

```
http://localhost:8080/swagger-ui.html
```

---

## API Reference

Base URL: `http://localhost:8080`

### Simple Chat

```
POST /api/ai/chat/simple?message=Hello
```

**Response:**
```json
{
  "success": true,
  "data": {
    "reply": "Hello! How can I help you today?",
    "model": "llama3",
    "processingTimeMs": 1240
  }
}
```

---

### Multi-Turn Chat

**First message:**
```
POST /api/ai/chat
```
```json
{
  "message": "My name is Alice"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "reply": "Nice to meet you, Alice! How can I help you?",
    "sessionId": "550e8400-e29b-41d4-a716-446655440000",
    "model": "llama3",
    "processingTimeMs": 980
  }
}
```

**Follow-up (include sessionId):**
```json
{
  "message": "What is my name?",
  "sessionId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "reply": "Your name is Alice, as you told me earlier!",
    "sessionId": "550e8400-e29b-41d4-a716-446655440000",
    "model": "llama3",
    "processingTimeMs": 870
  }
}
```

---

### Clear Session

```
DELETE /api/ai/chat/session/{sessionId}
```

---

### Summarize

```
POST /api/ai/summarize?text=Your long text here&sentences=3
```

---

### Translate

```
POST /api/ai/translate?text=Hello world&targetLanguage=French
```

**Response:**
```json
{
  "success": true,
  "data": {
    "reply": "Bonjour le monde",
    "model": "llama3",
    "processingTimeMs": 650
  }
}
```

---

### Sentiment Analysis

```
POST /api/ai/sentiment?text=This product is absolutely amazing!
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sentiment": "POSITIVE",
    "confidence": 0.95,
    "summary": "The reviewer expresses strong enthusiasm for the product.",
    "keyPhrases": ["absolutely amazing"]
  }
}
```

---

### Code Review

```
POST /api/ai/code-review?language=java&code=public int add(int a, int b){ return a-b; }
```

**Response:**
```json
{
  "success": true,
  "data": {
    "reply": "1. **Bug**: The method is named `add` but uses subtraction (`a - b`). Change to `return a + b;`",
    "model": "llama3",
    "processingTimeMs": 1530
  }
}
```

---

## All Endpoints

| Method   | URL                                  | Description                  |
|----------|--------------------------------------|------------------------------|
| `POST`   | `/api/ai/chat/simple?message=`       | Single-turn chat             |
| `POST`   | `/api/ai/chat`                       | Multi-turn chat with memory  |
| `DELETE` | `/api/ai/chat/session/{sessionId}`   | Clear conversation history   |
| `POST`   | `/api/ai/summarize?text=&sentences=` | Summarize text               |
| `POST`   | `/api/ai/translate?text=&targetLanguage=` | Translate text          |
| `POST`   | `/api/ai/sentiment?text=`            | Sentiment analysis           |
| `POST`   | `/api/ai/code-review?code=&language=`| Code review                  |
| `GET`    | `/actuator/health`                   | Health check                 |
| `GET`    | `/swagger-ui.html`                   | Swagger UI                   |

---

## Environment Variables

| Variable      | Default                   | Description         |
|---------------|---------------------------|---------------------|
| `OLLAMA_URL`  | `http://localhost:11434`  | Ollama server URL   |
| `OLLAMA_MODEL`| `llama3`                  | Model to use        |
| `SERVER_PORT` | `8080`                    | Application port    |

## Project Structure

```
src/main/java/com/example/ai/
├── AiApplication.java
├── config/
│   └── GlobalExceptionHandler.java
├── controller/
│   └── AiController.java
├── dto/
│   ├── ApiResponse.java
│   ├── ChatRequest.java
│   ├── ChatResponse.java
│   └── SentimentResult.java
└── service/
    └── AiService.java
```
