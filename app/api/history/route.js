import { NextResponse } from 'next/server';
import db from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stmt = db.prepare('SELECT * FROM scans ORDER BY timestamp DESC LIMIT 50');
    const history = stmt.all();
    
    // Parse riskFactors back to array for frontend
    const parsedHistory = history.map(item => ({
      ...item,
      riskFactors: JSON.parse(item.riskFactors)
    }));
    
    return NextResponse.json(parsedHistory);
  } catch (error) {
    console.error("History Error:", error);
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}
