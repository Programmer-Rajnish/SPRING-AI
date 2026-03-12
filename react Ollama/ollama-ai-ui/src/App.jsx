import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatPage from './pages/ChatPage';
import SummarizePage from './pages/SummarizePage';
import TranslatePage from './pages/TranslatePage';
import SentimentPage from './pages/SentimentPage';
import CodeReviewPage from './pages/CodeReviewPage';
import './styles/global.css';
import './App.css';

export default function App() {
  const [activePage, setActivePage] = useState('chat');
  const [chatHistory, setChatHistory] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleNewChat = () => {
    setSessionId(null);
    setMessages([]);
    setActivePage('chat');
  };

  const handleNewSession = (session) => {
    if (!session) return;
    setChatHistory(prev => {
      const exists = prev.find(h => h.sessionId === session.sessionId);
      if (exists) return prev;
      return [{ ...session, active: true }, ...prev.map(h => ({ ...h, active: false }))];
    });
  };

  const handleSelectHistory = (item) => {
    setActivePage('chat');
    // In a real app, reload conversation from server; here we just switch active
    setChatHistory(prev => prev.map(h => ({ ...h, active: h.sessionId === item.sessionId })));
  };

  const renderPage = () => {
    switch (activePage) {
      case 'chat':      return <ChatPage sessionId={sessionId} setSessionId={setSessionId} messages={messages} setMessages={setMessages} onNewSession={handleNewSession} />;
      case 'summarize': return <SummarizePage />;
      case 'translate': return <TranslatePage />;
      case 'sentiment': return <SentimentPage />;
      case 'codereview':return <CodeReviewPage />;
      default:          return <ChatPage sessionId={sessionId} setSessionId={setSessionId} messages={messages} setMessages={setMessages} onNewSession={handleNewSession} />;
    }
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          history={chatHistory}
          onSelectHistory={handleSelectHistory}
          onNewChat={handleNewChat}
        />
      )}
      <div className="app-main">
        {/* Mobile topbar */}
        <div className="app-topbar">
          <button className="app-topbar__menu" onClick={() => setSidebarOpen(v => !v)} aria-label="Toggle sidebar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <span className="app-topbar__title">Ollama AI</span>
        </div>
        <div className="app-content">
          {renderPage()}
        </div>
      </div>
    </div>
  );
}
