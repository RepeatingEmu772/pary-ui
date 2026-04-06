import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET all chats
export async function GET() {
  try {
    const chats = await prisma.chat.findMany({
      orderBy: {
        updatedAt: 'desc',
      },
      include: {
        messages: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    return NextResponse.json(chats);
  } catch (error) {
    console.error('Error fetching chats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chats' },
      { status: 500 }
    );
  }
}

// POST create a new chat
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, message } = body;

    const chat = await prisma.chat.create({
      data: {
        title: title || 'New Chat',
        messages: message
          ? {
              create: {
                role: 'user',
                content: message,
              },
            }
          : undefined,
      },
      include: {
        messages: true,
      },
    });

    return NextResponse.json(chat);
  } catch (error) {
    console.error('Error creating chat:', error);
    return NextResponse.json(
      { error: 'Failed to create chat' },
      { status: 500 }
    );
  }
}
