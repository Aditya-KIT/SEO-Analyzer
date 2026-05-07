import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, AlertTriangle, CheckCircle, Info, Download, AlertOctagon } from 'lucide-react';

export default function ReportPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const report = location.state?.report;

  if (!report) {
    return (
      <div className="report-empty">
        <div className="report-empty-icon">📊</div>
        <p className="report-empty-text">No report data found.</p>
        <button id="report-back-btn" className="report-empty-btn" onClick={() => navigate('/')}>
          Go back to home
        </button>
      </div>
    );
  }

  const { scores, crawlData, performanceData, aiInsights } = report;

  return (
    <div className="report-page">
      {/* Report Header Bar */}
      <div className="report-topbar">
        <div className="report-topbar__left">
          <button
            id="report-back-btn"
            className="report-back-btn"
            onClick={() => navigate('/')}
          >
            <ChevronLeft size={16} /> Back to Analyzer
          </button>
          <div>
            <h1 className="report-topbar__title">Analysis Report</h1>
            <a
              href={report.url}
              target="_blank"
              rel="noopener noreferrer"
              className="report-topbar__url"
            >
              {report.url}
            </a>
          </div>
        </div>
        <button
          className="report-print-btn"
          id="report-download-btn"
          onClick={() => window.print()}
        >
          <Download size={16} /> Download PDF
        </button>
      </div>

      {/* Scores Grid */}
      <div className="report-scores-grid">
        <ScoreCard title="Overall Score" score={scores.overall} isMain />
        <ScoreCard title="SEO Health" score={scores.seo} />
        <ScoreCard title="Performance" score={scores.performance} />
        <ScoreCard title="Content Quality" score={scores.content} />
      </div>

      {/* AI Insights */}
      <div className="report-ai-card">
        <div className="report-ai-card__header">
          <span className="report-ai-card__badge">✨</span>
          <h2 className="report-ai-card__title">AI Action Plan (Free Plan)</h2>
        </div>

        {aiInsights.improvements?.length > 0 ? (
          <div className="report-ai-columns" style={{ gridTemplateColumns: '1fr' }}>
            <div className="report-ai-col">
              <h3 className="report-ai-col__heading report-ai-col__heading--red" style={{ marginBottom: '1.5rem' }}>
                <AlertOctagon size={16} /> Top Priority Improvements
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {aiInsights.improvements.map((imp, idx) => (
                  <div key={idx} style={{ padding: '1.25rem', backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #1e293b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <AlertTriangle size={18} color={imp.priority === 'High' ? '#ef4444' : '#f59e0b'} />
                      <h4 style={{ color: 'white', margin: 0, fontSize: '1.1rem' }}>{imp.issue}</h4>
                      <span style={{ marginLeft: 'auto', fontSize: '0.8rem', padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: imp.priority === 'High' ? '#ef444420' : '#f59e0b20', color: imp.priority === 'High' ? '#ef4444' : '#f59e0b' }}>
                        {imp.priority}
                      </span>
                    </div>
                    <p style={{ color: '#cbd5e1', marginBottom: '0.75rem', fontSize: '0.95rem' }}>{imp.whyItMatters}</p>
                    <div style={{ backgroundColor: '#1e293b', padding: '0.75rem', borderRadius: '6px', borderLeft: '3px solid #3b82f6' }}>
                      <strong style={{ color: '#60a5fa', display: 'block', marginBottom: '0.25rem', fontSize: '0.85rem' }}>Fix Suggestion:</strong>
                      <span style={{ color: '#e2e8f0', fontFamily: 'monospace', fontSize: '0.9rem' }}>{imp.fix}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="report-no-issues" style={{ marginTop: '1rem' }}>
            <CheckCircle size={15} /> No critical issues found.
          </p>
        )}

        {/* Premium Upsell Message */}
        {aiInsights.premiumMessage && (
          <div style={{ marginTop: '2rem', padding: '1.5rem', borderRadius: '8px', background: 'linear-gradient(135deg, #1e3a8a, #312e81)', border: '1px solid #3b82f6', textAlign: 'center' }}>
            <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '0.5rem' }}>🚀</span>
            <p style={{ color: 'white', fontWeight: 'bold', margin: '0 0 1rem 0' }}>{aiInsights.premiumMessage}</p>
            <button style={{ padding: '0.75rem 1.5rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
              Upgrade Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreCard({ title, score, isMain }) {
  const color =
    !score ? '#cbd5e1'
    : score >= 90 ? '#22c55e'
    : score >= 50 ? '#f59e0b'
    : '#ef4444';

  const circumference = 251.2;
  const offset = score ? circumference - (circumference * score) / 100 : circumference;

  return (
    <div className={`score-card ${isMain ? 'score-card--main' : ''}`}>
      <p className="score-card__label">{title}</p>
      <div className="score-card__ring-wrap">
        <svg width="96" height="96" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="40" fill="none" stroke="#f1f5f9" strokeWidth="8" />
          <circle
            cx="48" cy="48" r="40"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 48 48)"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <span className="score-card__value" style={{ color }}>
          {score || 'N/A'}
        </span>
      </div>
    </div>
  );
}
