import React, { useState, useRef, useEffect } from 'react';
import MessageBubble, { TypingIndicator } from '../components/MessageBubble';
import { multiChat, clearSession } from '../services/api';
import { v4 as uuidv4 } from 'uuid';
import './ChatPage.css';

const SUGGESTIONS = [
  { icon: '💡', text: 'Explain quantum computing simply' },
  { icon: '✍️', text: 'Write a short poem about the ocean' },
  { icon: '🔢', text: 'How does recursion work?' },
  { icon: '🌍', text: "What's the capital of each continent?" },
];

export default function ChatPage({ sessionId, setSessionId, messages, setMessages, onNewSession }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = text.trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg = { id: uuidv4(), role: 'user', content: msg, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const data = await multiChat(msg, sessionId || null);
      if (data.sessionId && !sessionId) {
        setSessionId(data.sessionId);
        onNewSession({ sessionId: data.sessionId, title: msg.slice(0, 40), active: true });
      }
      const aiMsg = {
        id: uuidv4(),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toISOString(),
        processingTimeMs: data.processingTimeMs,
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const errMsg = { id: uuidv4(), role: 'assistant', content: `⚠️ ${err.message}`, timestamp: new Date().toISOString() };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleClearSession = async () => {
    if (sessionId) {
      try { await clearSession(sessionId); } catch {}
    }
    setMessages([]);
    setSessionId(null);
    onNewSession(null);
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="chat-page">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header__left">
          <h2 className="chat-header__title">Chat</h2>
          {sessionId && (
            <span className="chat-header__session" title={sessionId}>
              Session: {sessionId.slice(0, 8)}…
            </span>
          )}
        </div>
        {!isEmpty && (
          <button className="chat-header__clear" onClick={handleClearSession}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
              <path d="M20.49 9A9 9 0 005.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 013.51 15"/>
            </svg>
            New chat
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {isEmpty ? (
          <div className="chat-welcome">
            <div className="chat-welcome__logo">
              <span>✦</span>
            </div>
            <h1 className="chat-welcome__heading">Hello, there</h1>
            <p className="chat-welcome__sub">How can I help you today?</p>
            <div className="chat-suggestions">
              {SUGGESTIONS.map((s, i) => (
                <button key={i} className="chat-suggestion" onClick={() => sendMessage(s.text)}>
                  <span className="chat-suggestion__icon">{s.icon}</span>
                  <span>{s.text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="chat-messages__list">
            {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
            {loading && <TypingIndicator />}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="chat-input-wrap">
        <div className="chat-input-box">
          <textarea
            ref={textareaRef}
            className="chat-input__textarea"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Ollama AI…"
            rows={1}
            style={{ resize: 'none', minHeight: 48, maxHeight: 180 }}
          />
          <button
            className={`chat-input__send ${input.trim() && !loading ? 'active' : ''}`}
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            aria-label="Send"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
        <p className="chat-input__hint">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
