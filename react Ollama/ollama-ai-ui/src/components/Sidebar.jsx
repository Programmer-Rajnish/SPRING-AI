import React from 'react';
import './Sidebar.css';

const NAV_ITEMS = [
  { id: 'chat',      icon: '💬', label: 'Chat' },
  { id: 'summarize', icon: '📝', label: 'Summarize' },
  { id: 'translate', icon: '🌐', label: 'Translate' },
  { id: 'sentiment', icon: '💡', label: 'Sentiment' },
  { id: 'codereview',icon: '🔍', label: 'Code Review' },
];

export default function Sidebar({ activePage, onNavigate, history, onSelectHistory, onNewChat }) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar__logo">
        <div className="sidebar__logo-icon">
          <span>✦</span>
        </div>
        <span className="sidebar__logo-text">Ollama AI</span>
      </div>

      {/* New Chat */}
      <button className="sidebar__new-chat" onClick={onNewChat}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14"/>
        </svg>
        New chat
      </button>

      {/* Navigation */}
      <nav className="sidebar__nav">
        <p className="sidebar__section-label">Features</p>
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`sidebar__nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="sidebar__nav-icon">{item.icon}</span>
            <span>{item.label}</span>
            {activePage === item.id && <span className="sidebar__nav-indicator" />}
          </button>
        ))}
      </nav>

      {/* Chat History */}
      {history.length > 0 && (
        <div className="sidebar__history">
          <p className="sidebar__section-label">Recent</p>
          {history.slice(0, 8).map((item) => (
            <button
              key={item.sessionId}
              className={`sidebar__history-item ${item.active ? 'active' : ''}`}
              onClick={() => onSelectHistory(item)}
              title={item.title}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
              </svg>
              <span className="truncate">{item.title}</span>
            </button>
          ))}
        </div>
      )}

      {/* Bottom */}
      <div className="sidebar__bottom">
        <div className="sidebar__model-chip">
          <span className="sidebar__model-dot" />
          <span>llama3</span>
        </div>
      </div>
    </aside>
  );
}
