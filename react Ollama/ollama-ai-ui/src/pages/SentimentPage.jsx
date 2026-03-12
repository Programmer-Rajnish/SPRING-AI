import React, { useState } from 'react';
import { analyzeSentiment } from '../services/api';
import './ToolPage.css';
import './SentimentPage.css';

const SENTIMENT_CONFIG = {
  POSITIVE: { color: '#81c995', icon: '😊', bar: 0.85 },
  NEGATIVE: { color: '#f28b82', icon: '😞', bar: 0.85 },
  NEUTRAL:  { color: '#78d9ec', icon: '😐', bar: 0.5 },
  MIXED:    { color: '#fdd663', icon: '🤔', bar: 0.6 },
};

export default function SentimentPage() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await analyzeSentiment(text);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const cfg = result ? (SENTIMENT_CONFIG[result.sentiment] || SENTIMENT_CONFIG.NEUTRAL) : null;

  return (
    <div className="tool-page">
      <div className="tool-page__header">
        <div className="tool-page__icon">💡</div>
        <div>
          <h2 className="tool-page__title">Sentiment Analysis</h2>
          <p className="tool-page__desc">Detect emotion and tone in text</p>
        </div>
      </div>

      <div className="tool-page__body">
        <div className="tool-card">
          <label className="tool-label">Text to analyze</label>
          <textarea
            className="tool-textarea"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Enter text to analyze for sentiment…"
            rows={6}
          />
          <button
            className="tool-btn"
            onClick={handleSubmit}
            disabled={loading || !text.trim()}
          >
            {loading ? <span className="tool-spinner" /> : null}
            {loading ? 'Analyzing…' : 'Analyze Sentiment'}
          </button>
        </div>

        {error && <div className="tool-error">{error}</div>}

        {result && cfg && (
          <div className="sentiment-result fade-in">
            {/* Sentiment badge */}
            <div className="sentiment-badge" style={{ borderColor: cfg.color }}>
              <span className="sentiment-badge__icon">{cfg.icon}</span>
              <span className="sentiment-badge__label" style={{ color: cfg.color }}>
                {result.sentiment}
              </span>
            </div>

            {/* Confidence */}
            {result.confidence !== undefined && (
              <div className="sentiment-metric">
                <div className="sentiment-metric__row">
                  <span className="sentiment-metric__label">Confidence</span>
                  <span className="sentiment-metric__value" style={{ color: cfg.color }}>
                    {(result.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="sentiment-metric__bar-bg">
                  <div
                    className="sentiment-metric__bar"
                    style={{
                      width: `${result.confidence * 100}%`,
                      background: cfg.color,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Summary */}
            {result.summary && (
              <div className="sentiment-section">
                <p className="sentiment-section__label">Summary</p>
                <p className="sentiment-section__text">{result.summary}</p>
              </div>
            )}

            {/* Key phrases */}
            {result.keyPhrases && result.keyPhrases.length > 0 && (
              <div className="sentiment-section">
                <p className="sentiment-section__label">Key Phrases</p>
                <div className="sentiment-phrases">
                  {result.keyPhrases.map((p, i) => (
                    <span key={i} className="sentiment-phrase" style={{ borderColor: cfg.color + '44', color: cfg.color }}>
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
