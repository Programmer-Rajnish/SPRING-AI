import React, { useState } from 'react';
import { summarizeText } from '../services/api';
import ResultCard from '../components/ResultCard';
import './ToolPage.css';

export default function SummarizePage() {
  const [text, setText] = useState('');
  const [sentences, setSentences] = useState(3);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await summarizeText(text, sentences);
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
        <div className="tool-page__icon">📝</div>
        <div>
          <h2 className="tool-page__title">Summarize</h2>
          <p className="tool-page__desc">Condense long text into key points</p>
        </div>
      </div>

      <div className="tool-page__body">
        <div className="tool-card">
          <label className="tool-label">Paste your text</label>
          <textarea
            className="tool-textarea"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Enter or paste long text to summarize…"
            rows={8}
          />
          <div className="tool-row">
            <label className="tool-label" style={{ margin: 0 }}>
              Summary length
              <span className="tool-badge">{sentences} sentences</span>
            </label>
            <input
              type="range"
              min={1} max={10}
              value={sentences}
              onChange={e => setSentences(+e.target.value)}
              className="tool-range"
            />
          </div>
          <button
            className="tool-btn"
            onClick={handleSubmit}
            disabled={loading || !text.trim()}
          >
            {loading ? <span className="tool-spinner" /> : null}
            {loading ? 'Summarizing…' : 'Summarize'}
          </button>
        </div>

        {error && <div className="tool-error">{error}</div>}
        {result && (
          <ResultCard
            title="Summary"
            content={result.reply}
            meta={result.processingTimeMs ? `${(result.processingTimeMs/1000).toFixed(1)}s` : null}
          />
        )}
      </div>
    </div>
  );
}
