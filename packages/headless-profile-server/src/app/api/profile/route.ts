import { getProfileData, saveProfileData } from '@/lib/storage';
import { auth } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { SocialProfile } from '@/lib/types';

export const runtime = 'edge';

// [GET] 대시보드에서 데이터 로딩용
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await getProfileData();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Fetch Error:', error);
    return NextResponse.json({ success: false, message: 'Server Error' }, { status: 500 });
  }
}

// [POST] 데이터 저장용
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json() as SocialProfile;
    // body validation 로직은 여기 추가 가능 (zod 등 사용)
    
    await saveProfileData(body);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Save Error:', error);
    return NextResponse.json({ success: false, message: 'Failed to save data' }, { status: 500 });
  }
}