import { NextResponse } from 'next/server';
import db from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const stmt = db.prepare('SELECT * FROM scans WHERE id = ?');
    const scan = stmt.get(id);
    
    if (!scan) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }
    
    scan.riskFactors = JSON.parse(scan.riskFactors);
    // Backward compatibility for old scans without metrics
    scan.metrics = scan.metrics ? JSON.parse(scan.metrics) : null;
    return NextResponse.json(scan);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 });
  }
}
