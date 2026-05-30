import React from 'react';
import { ChatMessage } from '../types';
import { ImageIcon } from 'lucide-react';

interface ChatBubbleProps {
  key?: string | number;
  msg: ChatMessage;
  isSelf: boolean;
  maskName?: boolean;
}

export default function ChatBubble({ msg, isSelf, maskName = false }: ChatBubbleProps) {
  const bubbleBg = isSelf 
    ? 'bg-[#dcfce7] text-gray-800 border-green-200/60 shadow-xs rounded-2xl rounded-br-none ml-auto' 
    : 'bg-[#e5e7eb] text-gray-800 border-gray-300/60 shadow-xs rounded-2xl rounded-bl-none mr-auto';

  const senderName = isSelf ? 'Melfiano' : 'Agista';

  return (
    <div className={`flex flex-col max-w-[85%] sm:max-w-[75%] my-2 ${isSelf ? 'items-end ml-auto' : 'items-start mr-auto'}`}>
      {/* Sender Tag */}
      <span className={`text-[10px] uppercase tracking-wider font-semibold px-1.5 opacity-65 mb-0.5 ${isSelf ? 'text-violet-600' : 'text-rose-600'}`}>
        {senderName}
      </span>

      {/* Bubble Panel */}
      <div className={`p-3 rounded-2xl border text-sm leading-relaxed transition-all duration-300 hover:shadow ${bubbleBg}`}>
        {msg.isMedia ? (
          <div className="flex items-center gap-2 text-slate-500 py-1 font-mono text-xs">
            <ImageIcon className="w-4 h-4 text-slate-400 stroke-[1.5]" />
            <span>&lt;Media ditiadakan&gt;</span>
          </div>
        ) : (
          <p className="whitespace-pre-wrap break-words">{msg.message}</p>
        )}

        {/* Timestamp */}
        <div className="flex justify-end items-center gap-1 mt-1 opacity-55 text-[9px] font-mono select-none">
          <span>{msg.date}</span>
          <span className="opacity-50">•</span>
          <span>{msg.time}</span>
        </div>
      </div>
    </div>
  );
}
