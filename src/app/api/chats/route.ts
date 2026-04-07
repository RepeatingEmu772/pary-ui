import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { v4 as uuidv4 } from 'uuid';

// GET all chats (sessions)
export async function GET() {
  try {
    const sessions = await prisma.session.findMany({
      orderBy: {
        updated_at: 'desc',
      },
      include: {
        messages: {
          orderBy: {
            turn_index: 'asc',
          },
        },
      },
    });

    return NextResponse.json(sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}

// POST create a new chat (session)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, message } = body;

    const now = new Date();
    const session = await prisma.session.create({
      data: {
        session_id: uuidv4(),
        topic: title || 'New Chat',
        created_at: now,
        updated_at: now,
        mode: 'chat',
        friction_level: 'low',
        messages: message
          ? {
              create: {
                message_id: uuidv4(),
                role: 'user',
                content: message,
                turn_index: 0,
                created_at: now,
              },
            }
          : undefined,
      },
      include: {
        messages: true,
      },
    });

    return NextResponse.json(session);
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
