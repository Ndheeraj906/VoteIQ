import React from 'react';
import { ChatMessage } from '../../types';
import { Vote, User } from 'lucide-react';

const ChatMessageItem: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-civic-blue/10 flex items-center justify-center flex-shrink-0 mt-1">
          <Vote className="w-4 h-4 text-civic-blue" />
        </div>
      )}
      
      <div className={`max-w-[80%] px-4 py-3 text-sm leading-relaxed ${
        isUser 
          ? 'bg-civic-blue text-white rounded-2xl rounded-tr-sm' 
          : 'bg-slate-100 text-slate-800 rounded-2xl rounded-tl-sm border border-slate-200'
      }`}>
        <div className="prose prose-sm whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }} />
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0 mt-1">
          <User className="w-4 h-4 text-slate-500" />
        </div>
      )}
    </div>
  );
};

// Extremely basic markdown-like formatter for bold and lists
const formatMessage = (text: string) => {
  if (!text) return '';
  let formatted = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n- (.*?)/g, '\n• $1')
    .replace(/\n/g, '<br/>');
  return formatted;
};

export default ChatMessageItem;
