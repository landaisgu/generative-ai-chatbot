
import React from 'react';
import type { Message as MessageType } from '../types';
import { UserIcon, ModelIcon } from './icons';

interface MessageProps {
  message: MessageType;
}

const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.sender === 'user';

  // Basic markdown-like formatting for newlines
  const formattedText = message.text.split('\n').map((line, index) => (
    <p key={index}>{line || '\u00A0'}</p> // Use non-breaking space for empty lines
  ));

  return (
    <div className={`flex items-start gap-3 my-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
          <ModelIcon />
        </div>
      )}
      <div
        className={`max-w-xl rounded-2xl p-4 text-white shadow-md ${
          isUser
            ? 'bg-blue-600 rounded-br-none'
            : 'bg-gray-800 rounded-bl-none'
        }`}
      >
        <div className="prose prose-invert prose-p:my-0">{formattedText}</div>
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
          <UserIcon />
        </div>
      )}
    </div>
  );
};

export default Message;
