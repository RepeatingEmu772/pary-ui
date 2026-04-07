'use client';

import { useState, useEffect } from 'react';
import ChatHistory from '@/components/ChatHistory';
import ChatArea from '@/components/ChatArea';
import MessageInput from '@/components/MessageInput';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Chat {
  id: string;
  title: string;
  timestamp: Date;
  messages: Message[];
}

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [currentMessages, setCurrentMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load chats from database on mount
  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      const response = await fetch('/api/chats');
      const data = await response.json();

      const transformedChats = data.map((session: any) => ({
        id: session.session_id,
        title: session.topic || 'New Chat',
        timestamp: new Date(session.updated_at || session.created_at),
        messages: session.messages.map((msg: any) => ({
          id: msg.message_id,
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.created_at),
        })),
      }));

      setChats(transformedChats);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching chats:', error);
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setActiveChat(null);
    setCurrentMessages([]);
  };

  const handleDeleteChat = async (chatId: string) => {
    try {
      await fetch(`/api/chats/${chatId}`, {
        method: 'DELETE',
      });

      setChats(chats.filter((chat) => chat.id !== chatId));
      if (activeChat === chatId) {
        setActiveChat(null);
        setCurrentMessages([]);
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
    }
  };

  const handleSelectChat = (chatId: string) => {
    setActiveChat(chatId);
    const chat = chats.find((c) => c.id === chatId);
    if (chat) {
      setCurrentMessages(chat.messages);
    }
  };

  const handleSendMessage = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    const newMessages = [...currentMessages, userMessage];
    setCurrentMessages(newMessages);
    let currentChatId = activeChat;

    try {
      // If no active chat, create one
      if (!activeChat) {
        const response = await fetch('/api/chats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: content.slice(0, 50) + (content.length > 50 ? '...' : ''),
            message: content,
          }),
        });

        const newChat = await response.json();
        currentChatId = newChat.session_id;

        const transformedChat: Chat = {
          id: newChat.session_id,
          title: newChat.topic || 'New Chat',
          timestamp: new Date(newChat.updated_at || newChat.created_at),
          messages: newChat.messages.map((msg: any) => ({
            id: msg.message_id,
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.created_at),
          })),
        };

        setChats([transformedChat, ...chats]);
        setActiveChat(currentChatId);
      } else {
        // Add message to existing chat
        await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chatId: activeChat,
            role: 'user',
            content,
          }),
        });

        // Update local state
        setChats(
          chats.map((chat) =>
            chat.id === activeChat
              ? {
                  ...chat,
                  messages: newMessages,
                  timestamp: new Date(),
                  title: chat.messages.length === 0
                    ? content.slice(0, 50) + (content.length > 50 ? '...' : '')
                    : chat.title,
                }
              : chat
          )
        );
      }

      // Simulate AI response after 1 second
      setTimeout(async () => {
        const assistantContent = "I'm a demo assistant. This is where the AI response would appear!";
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: assistantContent,
          timestamp: new Date(),
        };

        const updatedMessages = [...newMessages, assistantMessage];
        setCurrentMessages((prev) =>
          prev.length === newMessages.length ? updatedMessages : prev
        );

        // Save assistant message to database
        if (currentChatId) {
          await fetch('/api/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chatId: currentChatId,
              role: 'assistant',
              content: assistantContent,
            }),
          });

          setChats((prevChats) =>
            prevChats.map((chat) =>
              chat.id === currentChatId
                ? { ...chat, messages: updatedMessages, timestamp: new Date() }
                : chat
            )
          );
        }
      }, 1000);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-zinc-950">
        <div className="text-zinc-600 dark:text-zinc-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white dark:bg-zinc-950">
      <ChatHistory
        chats={chats}
        activeChat={activeChat}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
      />
      <div className="flex-1 flex flex-col">
        <ChatArea messages={currentMessages} />
        <MessageInput onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
}
