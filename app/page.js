'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const scanUrl = async (e) => {
    e.preventDefault();
    if (!url) return;

    setIsScanning(true);
    setResult(null);
    setError(null);

    // Simulate scanning delay for animation effect
    await new Promise(r => setTimeout(r, 1500)); 

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || 'Failed to analyze URL');
      } else {
        setResult(data);
        fetchHistory(); // refresh history
      }
    } catch (err) {
      setError('An error occurred while connecting to the scanner.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      <header style={{ textAlign: 'center', marginBottom: '60px' }} className="animate-slide-up">
        <h1 className="gradient-text" style={{ fontSize: '3.5rem', marginBottom: '16px' }}>
          URL Intelligence Platform
        </h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
          Instantly detect scams, phishing attempts, and fake websites with our advanced heuristic engine.
        </p>
      </header>

      <div className="glass-panel animate-slide-up" style={{ padding: '40px', marginBottom: '40px', animationDelay: '0.1s' }}>
        <form onSubmit={scanUrl} style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <input 
            type="text" 
            className="input-field" 
            style={{ flex: '1 1 300px' }}
            placeholder="Enter website URL to scan (e.g., example.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isScanning}
          />
          <button type="submit" className="btn btn-primary" disabled={isScanning} style={{ minWidth: '160px', flex: '0 0 auto' }}>
            {isScanning ? <div className="spinner"></div> : 'Deep Scan'}
          </button>
        </form>

        {error && (
          <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--scam)', borderRadius: '12px' }}>
            {error}
          </div>
        )}
      </div>

      {isScanning && (
        <div className="glass-panel animate-slide-up" style={{ padding: '40px', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '20px' }}>Analyzing Security Footprint...</h2>
          <div className="meter-container" style={{ height: '8px', maxWidth: '400px', margin: '0 auto' }}>
            <div className="meter-fill" style={{ width: '60%', background: 'linear-gradient(90deg, #6366f1, #a5b4fc)', animation: 'pulseGlow 1.5s infinite' }}></div>
          </div>
        </div>
      )}

      {result && !isScanning && (
        <div className="glass-panel animate-slide-up" style={{ padding: '40px', marginBottom: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Scan Report</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', wordBreak: 'break-all' }}>{result.url}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '3rem', fontWeight: '800' }} className={`status-${result.status}`}>
                {result.score}/100
              </div>
              <div className={`score-badge ${result.status}`} style={{ display: 'inline-block', marginTop: '8px' }}>
                {result.status.toUpperCase()}
              </div>
            </div>
          </div>

          <div className="meter-container" style={{ marginBottom: '40px', height: '16px' }}>
            <div 
              className="meter-fill" 
              style={{ 
                width: `${result.score}%`, 
                backgroundColor: `var(--${result.status.toLowerCase()})`,
                boxShadow: `0 0 16px var(--${result.status.toLowerCase()}-glow)`
              }}
            ></div>
          </div>

          <h3 style={{ marginBottom: '16px' }}>Risk Factors Detected</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {result.riskFactors.length === 0 ? (
              <div style={{ padding: '20px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <span style={{ color: 'var(--safe)', fontWeight: '600' }}>✓ No significant risk factors detected.</span>
              </div>
            ) : (
              result.riskFactors.map((rf, idx) => (
                <div key={idx} style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', borderLeft: `4px solid ${rf.severity === 'critical' ? 'var(--scam)' : rf.severity === 'high' ? '#f43f5e' : 'var(--suspicious)'}` }}>
                  <h4 style={{ marginBottom: '8px', fontSize: '1.1rem' }}>{rf.factor}</h4>
                  <p style={{ color: 'var(--text-secondary)' }}>{rf.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="animate-slide-up" style={{ animationDelay: '0.2s', marginTop: '60px' }}>
          <h2 style={{ marginBottom: '20px' }}>Recent Scans</h2>
          <div className="history-grid">
            {history.map((item) => (
              <div key={item.id} className="glass-panel history-card" style={{ cursor: 'pointer' }} onClick={() => { setUrl(item.url); setResult(item); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <div className="header">
                  <span className={`score-badge ${item.status}`}>{item.status}</span>
                  <span style={{ fontWeight: '700' }} className={`status-${item.status}`}>{item.score}/100</span>
                </div>
                <div className="url">{item.url}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {new Date(item.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
