import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { v4 as uuidv4 } from 'uuid';

// POST create a new message
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { chatId, role, content } = body;

    if (!chatId || !role || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get the current message count for this session to determine turn_index
    const messageCount = await prisma.message.count({
      where: { session_id: chatId },
    });

    const message = await prisma.message.create({
      data: {
        message_id: uuidv4(),
        session_id: chatId,
        role,
        content,
        turn_index: messageCount,
        created_at: new Date(),
      },
    });

    // Update session's updated_at timestamp
    await prisma.session.update({
      where: { session_id: chatId },
      data: { updated_at: new Date() },
    });

    return NextResponse.json(message);
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json(
      { error: 'Failed to create message' },
      { status: 500 }
    );
  }
}
