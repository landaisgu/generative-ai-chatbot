
import React, { useState, useEffect, useRef } from 'react';
import type { Chat } from '@google/genai';
import { createChatSession } from './services/geminiService';
import type { Message as MessageType } from './types';
import Message from './components/Message';
import ChatInput from './components/ChatInput';

const App: React.FC = () => {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatSessionRef.current = createChatSession();
    setMessages([
      {
        id: 'initial-model-message',
        text: "Hello! I'm a generative AI assistant. How can I help you today?",
        sender: 'model',
      },
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (userMessage: string) => {
    if (!chatSessionRef.current || isLoading) return;

    setIsLoading(true);

    const userMessageId = `user-${Date.now()}`;
    const modelMessageId = `model-${Date.now()}`;
    
    setMessages(prev => [
      ...prev,
      { id: userMessageId, text: userMessage, sender: 'user' },
    ]);

    // Add a placeholder for the streaming response
    setMessages(prev => [
      ...prev,
      { id: modelMessageId, text: '...', sender: 'model' },
    ]);

    try {
      const stream = await chatSessionRef.current.sendMessageStream({ message: userMessage });
      let fullResponse = '';
      
      for await (const chunk of stream) {
        const chunkText = chunk.text;
        fullResponse += chunkText;
        setMessages(prev => prev.map(msg => 
          msg.id === modelMessageId ? { ...msg, text: fullResponse } : msg
        ));
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.map(msg => 
        msg.id === modelMessageId ? { ...msg, text: 'Sorry, I encountered an error. Please try again.' } : msg
      ));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-200 font-sans">
      <header className="p-4 bg-gray-800 border-b border-gray-700 shadow-lg">
        <h1 className="text-xl font-bold text-center text-white">Generative AI Chatbot</h1>
      </header>
      <main className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto">
          {messages.map((msg) => (
            <Message key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>
      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default App;
