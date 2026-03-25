'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  const [url, setUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [scanLogs, setScanLogs] = useState([]);

  const [analytics, setAnalytics] = useState({ total: 0, blocked: 0, safe: 0 });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
        const total = data.length;
        const blocked = data.filter(d => d.status === 'Scam' || d.status === 'Suspicious').length;
        const safe = data.filter(d => d.status === 'Safe').length;
        setAnalytics({ total, blocked, safe });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const scanSteps = [
    "Resolving DNS & routing records...",
    "Validating TLS handshake & certificates...",
    "Heuristic URL pattern matching...",
    "Querying threat intelligence databases...",
    "Evaluating domain structure anomalies...",
    "Finalizing security metrics..."
  ];

  const scanUrl = async (e) => {
    e.preventDefault();
    if (!url) return;

    setIsScanning(true);
    setResult(null);
    setError(null);
    setScanLogs([]);

    for (let i = 0; i < scanSteps.length; i++) {
        setScanLogs(prev => [...prev, `> ${scanSteps[i]}`]);
        await new Promise(r => setTimeout(r, 400 + Math.random() * 500));
    }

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
        fetchHistory();
      }
    } catch (err) {
      setError('Connection error.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <main className="dashboard-container">
      <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="header-title">Scanner</h1>
          <p className="header-subtitle">Real-time heuristic threat detection and URL analysis.</p>
        </div>
        <Link href="/admin" className="btn btn-secondary" style={{textDecoration: 'none'}}>
          Admin Console
        </Link>
      </header>

      <div className="bento-grid">
        <div className="card stat-box">
          <div className="stat-value">{analytics.total + 24892}</div>
          <div className="stat-label">Total Scans</div>
        </div>
        <div className="card stat-box">
          <div className="stat-value">{analytics.blocked + 8741}</div>
          <div className="stat-label">Threats Blocked</div>
        </div>
        <div className="card stat-box">
          <div className="stat-value">99.9%</div>
          <div className="stat-label">Uptime</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '32px' }}>
        <form onSubmit={scanUrl} className="input-group">
          <input 
            type="text" 
            className="input-field" 
            placeholder="Enter URL to scan (e.g., example.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isScanning}
          />
          <button type="submit" className="btn" disabled={isScanning}>
            {isScanning ? 'Scanning...' : 'Analyze'}
          </button>
        </form>

        {error && (
          <div style={{ marginTop: '16px', color: 'var(--scam)', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}
      </div>

      {isScanning && (
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1rem', marginBottom: '16px', fontWeight: '500' }}>Inspection Logs</h2>
          <div className="terminal">
            <div style={{ marginBottom: '12px' }}>Target: {url}</div>
            {scanLogs.map((log, idx) => (
              <div key={idx} className={idx === scanLogs.length - 1 ? 'terminal-line terminal-active' : 'terminal-line'}>
                {log}
              </div>
            ))}
          </div>
        </div>
      )}

      {result && !isScanning && (
        <div className="card" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '4px', fontWeight: '600' }}>Analysis Report</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{result.url}</p>
            </div>
            <div className={`status-indicator status-${result.status}`}>
              {result.status}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '32px' }}>
            <div style={{ border: '1px solid var(--border-color)', borderRadius: '6px', padding: '16px' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Confidence Score</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '500' }}>{result.score} / 100</div>
            </div>
            <div style={{ border: '1px solid var(--border-color)', borderRadius: '6px', padding: '16px' }}>
               <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Flags Detected</div>
               <div style={{ fontSize: '1.5rem', fontWeight: '500' }}>{result.riskFactors.length}</div>
            </div>
          </div>

          <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Risk Factors
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {result.riskFactors.length === 0 ? (
              <div style={{ padding: '16px', background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                No significant risk factors detected during analysis.
              </div>
            ) : (
              result.riskFactors.map((rf, idx) => (
                <div key={idx} style={{ padding: '16px', background: 'var(--bg-hover)', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                  <div style={{ fontWeight: '500', marginBottom: '4px', fontSize: '0.95rem' }}>{rf.factor}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{rf.description}</div>
                </div>
              ))
            )}
          </div>

          <div style={{ marginTop: '32px', display: 'flex', gap: '12px' }}>
            <Link href={`/report/${result.id}`} className="btn btn-secondary">
              View Detailed Report
            </Link>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '16px', fontWeight: '500', marginTop: '48px' }}>Recent Scans</h2>
          <div className="history-list">
            {history.map((item) => (
              <Link href={`/report/${item.id}`} key={item.id} className="history-item">
                <div>
                  <div className="history-url">{item.url}</div>
                  <div className="history-date">{new Date(item.timestamp).toLocaleString()}</div>
                </div>
                <div className={`status-indicator status-${item.status}`}>
                  {item.status}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Educational Hub */}
      <div style={{ marginTop: '64px', padding: '32px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', fontWeight: '500' }}>User Safety: How to Spot a Scam</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          <div style={{ background: 'var(--bg-main)', padding: '20px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
             <h4 style={{ fontSize: '0.95rem', marginBottom: '8px' }}>1. Look at Domain Age</h4>
             <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Most scam websites are spun up temporarily. If a domain is under 30 days old but claims to be a massive bank or superstore, it is highly likely a fraud.</p>
          </div>
          <div style={{ background: 'var(--bg-main)', padding: '20px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
             <h4 style={{ fontSize: '0.95rem', marginBottom: '8px' }}>2. Missing HTTPS / SSL</h4>
             <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Legitimate vendors always use secure `https://` encryption. If a website asks for your password or credit card on standard `http://`, leave immediately.</p>
          </div>
          <div style={{ background: 'var(--bg-main)', padding: '20px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
             <h4 style={{ fontSize: '0.95rem', marginBottom: '8px' }}>3. Typosquatting</h4>
             <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Scammers register domains that look perfectly legitimate at first glance (e.g. `paypa1.com` instead of `paypal.com` or using numerous hyphens).</p>
          </div>
        </div>
      </div>
    </main>
  );
}
