'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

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
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async (id) => {
    if (!confirm('Are you sure you want to delete this scan record?')) return;
    try {
      const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setHistory(prev => prev.filter(h => h.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="dashboard-container" style={{textAlign: 'center', paddingTop: '100px'}}>Loading Admin Panel...</div>;

  return (
    <main className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px' }}>
        <div>
          <h1 className="header-title">Admin Control Panel</h1>
          <p className="header-subtitle">Manage global scanning activity and threat logs.</p>
        </div>
        <Link href="/" className="btn btn-secondary" style={{textDecoration: 'none'}}>← Back to Scanner</Link>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'x-auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'var(--bg-hover)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '16px 24px', fontWeight: '500', color: 'var(--text-secondary)' }}>Target URL</th>
              <th style={{ padding: '16px 24px', fontWeight: '500', color: 'var(--text-secondary)' }}>Verdict</th>
              <th style={{ padding: '16px 24px', fontWeight: '500', color: 'var(--text-secondary)' }}>Score</th>
              <th style={{ padding: '16px 24px', fontWeight: '500', color: 'var(--text-secondary)' }}>Timestamp</th>
              <th style={{ padding: '16px 24px', fontWeight: '500', color: 'var(--text-secondary)', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>No records found.</td></tr>
            ) : (
              history.map(item => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '16px 24px' }}>{item.url}</td>
                  <td style={{ padding: '16px 24px' }}>
                    <span className={`status-indicator status-${item.status}`} style={{ fontSize: '0.7rem' }}>{item.status}</span>
                  </td>
                  <td style={{ padding: '16px 24px', fontWeight: '500' }}>{item.score}/100</td>
                  <td style={{ padding: '16px 24px', color: 'var(--text-secondary)' }}>{new Date(item.timestamp).toLocaleString()}</td>
                  <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                    <Link href={`/report/${item.id}`} style={{ marginRight: '16px', color: 'var(--safe)', textDecoration: 'none' }}>View</Link>
                    <button onClick={() => deleteRecord(item.id)} style={{ background: 'none', border: 'none', color: 'var(--scam)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem' }}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
