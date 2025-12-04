import { getProfileData } from '@/lib/storage';
import { generateRDF } from '@/lib/rdf';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  try {
    const profile = await getProfileData();
    
    // 요청 URL을 기반으로 Base URL 설정
    const url = new URL(req.url);
    const baseUrl = `${url.protocol}//${url.host}`;
    
    const rdfData = generateRDF(profile, baseUrl);

    return new NextResponse(rdfData, {
      headers: {
        'Content-Type': 'text/turtle; charset=utf-8',
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300'
      }
    });
  } catch (error) {
    console.error('RDF Generation Error:', error);
    return NextResponse.json({ error: 'Failed to generate RDF' }, { status: 500 });
  }
}