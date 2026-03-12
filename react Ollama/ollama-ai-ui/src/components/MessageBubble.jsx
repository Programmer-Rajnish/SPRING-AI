import React, { useState } from 'react';
import './MessageBubble.css';

function CodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="code-block">
      <div className="code-block__header">
        <span className="code-block__lang">{language || 'code'}</span>
        <button className="code-block__copy" onClick={copy}>
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code-block__pre"><code>{code}</code></pre>
    </div>
  );
}

function renderContent(text) {
  if (!text) return null;
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => {
    if (part.startsWith('```')) {
      const lines = part.slice(3, -3).split('\n');
      const lang = lines[0].trim();
      const code = lines.slice(1).join('\n');
      return <CodeBlock key={i} code={code} language={lang} />;
    }
    // Bold, inline code, line breaks
    const html = part
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      .replace(/\n/g, '<br/>');
    return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
  });
}

export default function MessageBubble({ message }) {
  const { role, content, timestamp, processingTimeMs } = message;
  const isUser = role === 'user';

  return (
    <div className={`message-row ${isUser ? 'message-row--user' : 'message-row--ai'}`}>
      {!isUser && (
        <div className="message-avatar message-avatar--ai">
          <span>✦</span>
        </div>
      )}

      <div className={`message-bubble ${isUser ? 'message-bubble--user' : 'message-bubble--ai'}`}>
        {!isUser && (
          <div className="message-bubble__name">Ollama AI</div>
        )}
        <div className="message-bubble__content">
          {renderContent(content)}
        </div>
        <div className="message-bubble__meta">
          {timestamp && (
            <span>{new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          )}
          {processingTimeMs && (
            <span>{(processingTimeMs / 1000).toFixed(1)}s</span>
          )}
        </div>
      </div>

      {isUser && (
        <div className="message-avatar message-avatar--user">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
          </svg>
        </div>
      )}
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="message-row message-row--ai">
      <div className="message-avatar message-avatar--ai">
        <span>✦</span>
      </div>
      <div className="message-bubble message-bubble--ai message-bubble--typing">
        <div className="typing-dots">
          <span /><span /><span />
        </div>
      </div>
    </div>
  );
}
