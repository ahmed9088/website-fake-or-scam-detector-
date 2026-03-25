import { NextResponse } from 'next/server';
import db from '../../../lib/db';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    let urlObj;
    try {
        urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
    } catch (e) {
        return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    // Basic heuristic engine
    let score = 100;
    const riskFactors = [];
    
    // Check HTTPS
    if (urlObj.protocol !== 'https:') {
      score -= 30;
      riskFactors.push({ factor: 'No HTTPS', description: 'The website does not use a secure connection.', severity: 'high' });
    }

    // Check suspicious keywords
    const suspiciousKeywords = ['login', 'secure', 'bank', 'update', 'verify', 'account', 'free', 'win'];
    const hasSuspiciousKeyword = suspiciousKeywords.some(keyword => urlObj.hostname.includes(keyword) || urlObj.pathname.includes(keyword));
    if (hasSuspiciousKeyword) {
      score -= 20;
      riskFactors.push({ factor: 'Suspicious Keywords', description: 'The URL contains words commonly used in phishing attacks.', severity: 'medium' });
    }

    // Check domain length and hyphens
    if (urlObj.hostname.length > 30) {
      score -= 10;
      riskFactors.push({ factor: 'Long Domain Name', description: 'Unusually long domain names can be a sign of a scam.', severity: 'low' });
    }
    if ((urlObj.hostname.match(/-/g) || []).length > 2) {
      score -= 15;
      riskFactors.push({ factor: 'Multiple Hyphens', description: 'Multiple hyphens in a domain name are often used by fake sites.', severity: 'medium' });
    }

    // Simulate external API (Google Safe Browsing / VirusTotal)
    const isMockMalicious = urlObj.hostname.includes('evil') || urlObj.hostname.includes('scam') || urlObj.hostname.includes('fake');
    if (isMockMalicious) {
      score -= 50;
      riskFactors.push({ factor: 'Blacklisted', description: 'This domain is flagged as malicious by external reputation engines.', severity: 'critical' });
    }

    // Simulated Domain Age check
    if (Math.random() > 0.7 && !isMockMalicious) {
      score -= 20;
      riskFactors.push({ factor: 'Recently Registered', description: 'The domain was registered recently, which is common for scam sites.', severity: 'medium' });
    }

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    let status = 'Safe';
    if (score < 40) status = 'Scam';
    else if (score < 70) status = 'Suspicious';

    // Generate deterministic mock advanced metrics based on URL length
    const mockIps = ['192.168.1.1', '104.21.43.12', '185.199.108.153', 'unknown'];
    const mockLocations = ['US - Ashburn', 'EU - Frankfurt', 'AP - Singapore', 'RU - Moscow'];
    const mockIssuers = ['Let\'s Encrypt', 'DigiCert', 'Cloudflare', 'Self-Signed'];
    const mockRegistrars = ['GoDaddy', 'Namecheap', 'Cloudflare', 'Unknown offshore registrar'];
    
    const hash = url.length + (urlObj.hostname.length * 2);
    const domainAgeDays = isMockMalicious ? (hash % 14) + 1 : 365 + (hash % 1000);
    const regDate = new Date();
    regDate.setDate(regDate.getDate() - domainAgeDays);

    const metrics = {
      ipAddress: mockIps[hash % mockIps.length],
      serverLocation: mockLocations[(hash + 1) % mockLocations.length],
      sslIssuer: isMockMalicious ? 'Self-Signed' : mockIssuers[(hash + 2) % mockIssuers.length],
      frameworkHint: hasSuspiciousKeyword ? 'Unknown Script' : 'React/Next.js',
      domainAgeDays,
      registrar: isMockMalicious ? mockRegistrars[3] : mockRegistrars[(hash + 3) % 3],
      registrationDate: regDate.toISOString().split('T')[0]
    };

    const id = crypto.randomUUID();
    const result = {
      id,
      url,
      score,
      status,
      riskFactors,
      metrics
    };

    // Save to database
    db.prepare(`
      INSERT INTO scans (id, url, score, status, riskFactors, metrics) 
      VALUES (@id, @url, @score, @status, @riskFactors, @metrics)
    `).run({
      id,
      url,
      score,
      status,
      riskFactors: JSON.stringify(riskFactors),
      metrics: JSON.stringify(metrics)
    });

    return NextResponse.json(result);

  } catch (error) {
    console.error("Analysis Error:", error);
    return NextResponse.json({ error: 'Failed to analyze URL. ' + error.message }, { status: 500 });
  }
}
