import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Loader2, Search, Shield, Zap, BarChart2, TrendingUp, Activity } from 'lucide-react';

const STEPS = [
  { icon: <Search size={18} />, text: 'Scanning website structure...' },
  { icon: <TrendingUp size={18} />, text: 'Evaluating growth opportunities...' },
  { icon: <Zap size={18} />, text: 'Running performance diagnostics...' },
  { icon: <Activity size={18} />, text: 'Analyzing user experience signals...' },
  { icon: <Shield size={18} />, text: 'Detecting SEO improvement areas...' },
  { icon: <BarChart2 size={18} />, text: 'Generating smart optimization insights...' },
];

export default function AnalyzePage() {
  const [searchParams] = useSearchParams();
  const url = searchParams.get('url');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!url) { navigate('/'); return; }

    // Cycle through steps visually
    const stepInterval = setInterval(() => {
      setActiveStep((s) => (s < STEPS.length - 1 ? s + 1 : s));
    }, 3000);

    const runAnalysis = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const config = {
          headers: {
            Authorization: `Bearer ${token}`
          }
        };
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const response = await axios.post(`${API_URL}/api/analyze`, { url }, config);
        navigate('/report', { state: { report: response.data } });
      } catch (err) {
        console.error(err);
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        } else {
          setError(err.response?.data?.message || err.message || 'An error occurred during analysis');
        }
        setLoading(false);
      } finally {
        clearInterval(stepInterval);
      }
    };

    runAnalysis();
    return () => clearInterval(stepInterval);
  }, [url, navigate]);

  if (error) {
    return (
      <div className="analyze-page">
        <div className="analyze-error-card">
          <div className="analyze-error-icon">✕</div>
          <h2 className="analyze-error-title">Analysis Failed</h2>
          <p className="analyze-error-msg">{error}</p>
          <button
            id="try-again-btn"
            className="analyze-error-btn"
            onClick={() => navigate('/')}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="analyze-page">
      <div className="analyze-card">
        {/* Spinner */}
        <div className="analyze-spinner-wrap">
          <div className="analyze-spinner-ring" />
          <div className="analyze-spinner-icon">
            <Loader2 size={28} className="analyze-spinning" />
          </div>
        </div>

        <h2 className="analyze-title">Analyzing Your Website</h2>
        <p className="analyze-url">{url}</p>

        {/* Progress Steps */}
        <div className="analyze-steps">
          {STEPS.map((step, idx) => (
            <div
              key={idx}
              className={`analyze-step ${idx <= activeStep ? 'analyze-step--active' : ''} ${idx < activeStep ? 'analyze-step--done' : ''}`}
            >
              <span className="analyze-step__icon">{step.icon}</span>
              <span className="analyze-step__text">{step.text}</span>
            </div>
          ))}
        </div>

        <p className="analyze-note">This may take 1-2 minutes. Please wait…</p>
      </div>
    </div>
  );
}
