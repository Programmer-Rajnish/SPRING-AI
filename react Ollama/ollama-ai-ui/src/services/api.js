import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000,
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const msg =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Something went wrong';
    return Promise.reject(new Error(msg));
  }
);

// 1. Simple single-turn chat
export const simpleChat = (message) =>
  api.post(`/api/ai/chat/simple`, null, { params: { message } }).then((r) => r.data.data);

// 2. Multi-turn chat with memory
export const multiChat = (message, sessionId = null) =>
  api.post(`/api/ai/chat`, { message, sessionId }).then((r) => r.data.data);

// 3. Clear chat session
export const clearSession = (sessionId) =>
  api.delete(`/api/ai/chat/session/${sessionId}`).then((r) => r.data);

// 4. Summarize text
export const summarizeText = (text, sentences = 3) =>
  api.post(`/api/ai/summarize`, null, { params: { text, sentences } }).then((r) => r.data.data);

// 5. Translate text
export const translateText = (text, targetLanguage) =>
  api.post(`/api/ai/translate`, null, { params: { text, targetLanguage } }).then((r) => r.data.data);

// 6. Sentiment analysis
export const analyzeSentiment = (text) =>
  api.post(`/api/ai/sentiment`, null, { params: { text } }).then((r) => r.data.data);

// 7. Code review
export const codeReview = (code, language = 'java') =>
  api.post(`/api/ai/code-review`, null, { params: { code, language } }).then((r) => r.data.data);

// Health check
export const healthCheck = () =>
  api.get(`/actuator/health`).then((r) => r.data);

export default api;
