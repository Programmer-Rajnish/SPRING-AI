import React, { useState } from 'react';
import { codeReview } from '../services/api';
import ResultCard from '../components/ResultCard';
import './ToolPage.css';

const LANGUAGES = ['java','python','javascript','typescript','go','rust','c','cpp','cs','php','ruby','kotlin','swift'];

export default function CodeReviewPage() {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('java');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await codeReview(code, language);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tool-page">
      <div className="tool-page__header">
        <div className="tool-page__icon">🔍</div>
        <div>
          <h2 className="tool-page__title">Code Review</h2>
          <p className="tool-page__desc">AI-powered code analysis and best practices</p>
        </div>
      </div>

      <div className="tool-page__body">
        <div className="tool-card">
          <label className="tool-label">Language</label>
          <div className="lang-chips">
            {LANGUAGES.map(l => (
              <button
                key={l}
                className={`lang-chip ${language === l ? 'active' : ''}`}
                onClick={() => setLanguage(l)}
              >{l}</button>
            ))}
          </div>

          <label className="tool-label">Paste your code</label>
          <textarea
            className="tool-textarea tool-textarea--mono"
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder={`// Paste your ${language} code here…`}
            rows={14}
            spellCheck={false}
          />

          <button
            className="tool-btn"
            onClick={handleSubmit}
            disabled={loading || !code.trim()}
          >
            {loading ? <span className="tool-spinner" /> : null}
            {loading ? 'Reviewing…' : 'Review Code'}
          </button>
        </div>

        {error && <div className="tool-error">{error}</div>}
        {result && (
          <ResultCard
            title={`Code Review — ${language}`}
            content={result.reply}
            meta={result.processingTimeMs ? `${(result.processingTimeMs/1000).toFixed(1)}s` : null}
          />
        )}
      </div>
    </div>
  );
}
