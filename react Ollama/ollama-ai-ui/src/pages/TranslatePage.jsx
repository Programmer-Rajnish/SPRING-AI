import React, { useState } from 'react';
import { translateText } from '../services/api';
import ResultCard from '../components/ResultCard';
import './ToolPage.css';

const LANGUAGES = [
  'French','Spanish','German','Japanese','Chinese','Hindi','Arabic',
  'Portuguese','Russian','Italian','Korean','Turkish','Dutch','Polish',
];

export default function TranslatePage() {
  const [text, setText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('French');
  const [customLang, setCustomLang] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lang = targetLanguage === 'Other' ? customLang : targetLanguage;

  const handleSubmit = async () => {
    if (!text.trim() || !lang.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await translateText(text, lang);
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
        <div className="tool-page__icon">🌐</div>
        <div>
          <h2 className="tool-page__title">Translate</h2>
          <p className="tool-page__desc">Translate text into any language</p>
        </div>
      </div>

      <div className="tool-page__body">
        <div className="tool-card">
          <label className="tool-label">Text to translate</label>
          <textarea
            className="tool-textarea"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Enter text to translate…"
            rows={6}
          />

          <label className="tool-label">Target language</label>
          <div className="lang-chips">
            {LANGUAGES.map(l => (
              <button
                key={l}
                className={`lang-chip ${targetLanguage === l ? 'active' : ''}`}
                onClick={() => setTargetLanguage(l)}
              >{l}</button>
            ))}
            <button
              className={`lang-chip ${targetLanguage === 'Other' ? 'active' : ''}`}
              onClick={() => setTargetLanguage('Other')}
            >Other…</button>
          </div>

          {targetLanguage === 'Other' && (
            <input
              className="tool-input"
              value={customLang}
              onChange={e => setCustomLang(e.target.value)}
              placeholder="Type a language (e.g. Swahili)"
            />
          )}

          <button
            className="tool-btn"
            onClick={handleSubmit}
            disabled={loading || !text.trim() || !lang.trim()}
          >
            {loading ? <span className="tool-spinner" /> : null}
            {loading ? 'Translating…' : `Translate to ${lang}`}
          </button>
        </div>

        {error && <div className="tool-error">{error}</div>}
        {result && (
          <ResultCard
            title={`Translation → ${lang}`}
            content={result.reply}
            meta={result.processingTimeMs ? `${(result.processingTimeMs/1000).toFixed(1)}s` : null}
          />
        )}
      </div>
    </div>
  );
}
