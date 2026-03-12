import React, { useState } from 'react';
import './ResultCard.css';

export default function ResultCard({ title, content, meta }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderContent = (text) => {
    if (!text) return null;
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const lines = part.slice(3, -3).split('\n');
        const lang = lines[0].trim();
        const code = lines.slice(1).join('\n');
        return (
          <div className="result-code-block" key={i}>
            {lang && <div className="result-code-lang">{lang}</div>}
            <pre><code>{code}</code></pre>
          </div>
        );
      }
      const html = part
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code class="result-inline-code">$1</code>')
        .replace(/\n/g, '<br/>');
      return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
    });
  };

  return (
    <div className="result-card fade-in">
      <div className="result-card__header">
        <div className="result-card__title-row">
          <span className="result-card__dot" />
          <span className="result-card__title">{title}</span>
          {meta && <span className="result-card__meta">{meta}</span>}
        </div>
        <button className="result-card__copy" onClick={copy}>
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <div className="result-card__content">
        {renderContent(content)}
      </div>
    </div>
  );
}
