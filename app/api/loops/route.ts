import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { currentUser } from '@clerk/nextjs/server';

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { audioUrl, title } = await req.json();

    const loop = await prisma.loop.create({
      data: {
        audioUrl,
        title,
        creatorId: user.id,
      },
    });

    return NextResponse.json(loop);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create loop' }, { status: 500 });
  }
}
