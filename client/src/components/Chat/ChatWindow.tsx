import React, { useRef, useEffect, useState } from 'react';
import { Send, Vote, Loader2 } from 'lucide-react';
import { ChatMessage } from '../../types';
import MessageItem from './ChatMessage';

interface Props {
  messages: ChatMessage[];
  onSendMessage: (msg: string) => void;
  loading: boolean;
}

const ChatWindow: React.FC<Props> = ({ messages, onSendMessage, loading }) => {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      <div className="bg-civic-blue p-4 flex items-center gap-3 text-white">
        <div className="bg-white p-2 rounded-full">
          <Vote className="h-6 w-6 text-civic-blue" />
        </div>
        <div>
          <h2 className="font-bold">CivicGuide</h2>
          <p className="text-xs text-blue-200">Non-partisan AI Assistant</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
            <Vote className="h-16 w-16 text-slate-200" />
            <p className="text-center">Ask me anything about how elections work,<br/>voter registration, or your voting rights!</p>
          </div>
        ) : (
          messages.map((m, i) => (
            <MessageItem key={i} message={m} />
          ))
        )}
        {loading && messages[messages.length - 1]?.role !== 'assistant' && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
              <Vote className="w-4 h-4 text-civic-blue" />
            </div>
            <div className="bg-slate-100 px-4 py-2 rounded-2xl rounded-tl-sm flex items-center gap-1">
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 bg-slate-50 border-t border-slate-200">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Type your question here..."
            className="w-full pl-4 pr-12 py-3 rounded-full border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-blue focus:border-transparent disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="absolute right-2 top-2 p-1.5 bg-civic-blue text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatWindow;
