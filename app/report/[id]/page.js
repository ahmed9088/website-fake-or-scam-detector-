'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';

export default function ReportPage({ params }) {
  const { id } = use(params);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/report/${id}`)
      .then(res => res.json())
      .then(data => {
        setReport(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
        <div style={{ color: 'var(--text-secondary)' }}>Loading report data...</div>
      </div>
    );
  }

  if (!report || report.error) {
    return (
      <div className="dashboard-container" style={{ textAlign: 'center', paddingTop: '100px' }}>
        <h1 style={{ color: 'var(--scam)', marginBottom: '16px' }}>Report Not Found</h1>
        <Link href="/" className="btn btn-secondary">Return to Dashboard</Link>
      </div>
    );
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Report link copied to clipboard!');
  };

  return (
    <main className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px' }} className="print-hide">
        <Link href="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
          ← Back to Scanner
        </Link>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleCopyLink} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Copy Link
          </button>
          <button onClick={() => window.print()} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Export PDF
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: '48px' }}>
        <div style={{ marginBottom: '48px', borderBottom: '1px solid var(--border-color)', paddingBottom: '32px' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '600', marginBottom: '8px' }}>Threat Intelligence Report</h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{report.url}</p>
          <div style={{ display: 'flex', gap: '24px', marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <div>Scanned: {new Date(report.timestamp).toLocaleString()}</div>
            <div>ID: {report.id}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '48px' }}>
          <div style={{ background: 'var(--bg-main)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Final Verdict
            </h3>
            <div className={`status-indicator status-${report.status}`} style={{ fontSize: '1rem', padding: '8px 16px', marginBottom: '16px' }}>
              {report.status.toUpperCase()}
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Confidence Score: <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{report.score}/100</span>
            </div>
          </div>

          <div style={{ background: 'var(--bg-main)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Security Metrics
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>TLS/SSL Encrypted</span>
                <strong style={{ color: report.url.includes('https') ? 'var(--safe)' : 'var(--scam)' }}>
                  {report.url.includes('https') ? 'Verified' : 'Missing'}
                </strong>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Threat Intelligence Query</span>
                <strong style={{ color: report.status === 'Safe' ? 'var(--safe)' : 'var(--suspicious)' }}>
                  {report.status === 'Safe' ? 'Clear' : 'Flagged'}
                </strong>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Domain Anomalies</span>
                <strong style={{ color: report.riskFactors.length > 0 ? 'var(--suspicious)' : 'var(--safe)' }}>
                  {report.riskFactors.length > 0 ? 'Detected' : 'None'}
                </strong>
              </li>
            </ul>
          </div>
        </div>

          <div style={{ marginBottom: '48px' }}>
            <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Advanced Network & Server Metrics
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', padding: '24px', background: 'var(--bg-main)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>IP Address</div>
                <div style={{ fontWeight: '500', fontFamily: 'JetBrains Mono, monospace' }}>{report.metrics.ipAddress}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Server Location</div>
                <div style={{ fontWeight: '500' }}>{report.metrics.serverLocation}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>SSL Issuer</div>
                <div style={{ fontWeight: '500' }}>{report.metrics.sslIssuer}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Framework Fingerprint</div>
                <div style={{ fontWeight: '500' }}>{report.metrics.frameworkHint}</div>
              </div>
            </div>

            {report.metrics.registrar && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', padding: '24px', background: 'var(--bg-main)', borderRadius: '8px', border: '1px solid var(--border-color)', marginTop: '16px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Domain Registrar</div>
                  <div style={{ fontWeight: '500' }}>{report.metrics.registrar}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Registration Date</div>
                  <div style={{ fontWeight: '500' }}>{report.metrics.registrationDate}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Domain Age</div>
                  <div style={{ fontWeight: '500', color: report.metrics.domainAgeDays < 30 ? 'var(--scam)' : 'var(--text-primary)' }}>
                    {report.metrics.domainAgeDays} Days {report.metrics.domainAgeDays < 30 && '(High Risk - Very New)'}
                  </div>
                </div>
              </div>
            )}
          </div>

        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '500', marginBottom: '24px', paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
            Detailed Threat Analysis
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {report.riskFactors.length === 0 ? (
              <div style={{ padding: '20px', background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderLeft: '3px solid var(--safe)', borderRadius: '6px' }}>
                <div style={{ color: 'var(--text-primary)', fontWeight: '500', marginBottom: '4px' }}>Zero Threats Detected</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>The scanned URL passed all heuristic and historical checks. There are no known phishing or malware signatures associated with this host.</div>
              </div>
            ) : (
              report.riskFactors.map((rf, idx) => (
                <div key={idx} style={{ padding: '20px', background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderLeft: `3px solid ${rf.severity === 'critical' ? 'var(--scam)' : rf.severity === 'high' ? '#f43f5e' : 'var(--suspicious)'}`, borderRadius: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{rf.factor}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Severity: {rf.severity}
                    </div>
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>{rf.description}</div>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div style={{ marginTop: '64px', paddingTop: '24px', borderTop: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
          Report generated by Advanced Scam Website Detector. This document is automatically classified and intended for user review only.
        </div>
      </div>

      <style jsx global>{`
        @media print {
          .print-hide { display: none !important; }
        }
      `}</style>
    </main>
  );
}
