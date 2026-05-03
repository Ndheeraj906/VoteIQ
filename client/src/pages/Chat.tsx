import React from 'react';
import ChatWindow from '../components/Chat/ChatWindow';
import SuggestedQuestions from '../components/Chat/SuggestedQuestions';
import { useChat } from '../hooks/useChat';
import { Bot, Info } from 'lucide-react';

const ChatPage = () => {
  const { messages, sendMessage, loading } = useChat();

  return (
    <div className="max-w-5xl mx-auto grid md:grid-cols-4 gap-8">
      
      <div className="md:col-span-1 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2 flex items-center">
            <Bot className="w-6 h-6 mr-2 text-civic-blue" />
            CivicGuide
          </h1>
          <p className="text-sm text-slate-600">Your personal, non-partisan expert on the election process.</p>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800 flex items-start gap-3">
          <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>CivicGuide provides educational information, not specific voting advice. It cannot access real-time local election results.</p>
        </div>

        <div className="hidden md:block">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Capabilities</h3>
          <ul className="space-y-2 text-sm text-slate-700">
            <li>✓ Explains voting rights</li>
            <li>✓ Details registration steps</li>
            <li>✓ Breaks down electoral systems</li>
            <li>✓ Clarifies certification processes</li>
          </ul>
        </div>
      </div>

      <div className="md:col-span-3">
        <ChatWindow 
          messages={messages} 
          onSendMessage={sendMessage} 
          loading={loading} 
        />
        
        {messages.length === 0 && (
          <SuggestedQuestions onSelect={sendMessage} />
        )}
      </div>

    </div>
  );
};

export default ChatPage;
