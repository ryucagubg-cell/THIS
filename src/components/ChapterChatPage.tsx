import React, { useState, useMemo } from 'react';
import { ChapterData, ChatMessage } from '../types';
import ChatBubble from './ChatBubble';
import { isMelfiano } from '../utils/privacy';
import { BookOpen, Sparkles, Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface ChapterChatPageProps {
  chapter: ChapterData;
  messages: ChatMessage[];
  privacyActive: boolean;
  selfName: string;
  partnerName: string;
}

export default function ChapterChatPage({
  chapter,
  messages,
  privacyActive,
  selfName,
  partnerName
}: ChapterChatPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 8; // Optimal size for readable scroll container height

  // Filter messages based on search query
  const filteredMessages = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    const q = searchQuery.toLowerCase();
    return messages.filter(m => m.message.toLowerCase().includes(q));
  }, [messages, searchQuery]);

  // Reset page index when search query changes
  React.useEffect(() => {
    setCurrentPage(0);
  }, [searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredMessages.length / itemsPerPage));
  const activePage = Math.min(currentPage, totalPages - 1);

  const paginatedMessages = useMemo(() => {
    const start = activePage * itemsPerPage;
    return filteredMessages.slice(start, start + itemsPerPage);
  }, [filteredMessages, activePage, itemsPerPage]);

  return (
    <div className="space-y-3 text-slate-800 p-1 md:p-2 h-full flex flex-col justify-between">
      <div>
        {/* Dynamic header stamp indicator */}
        <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-slate-500 border-b border-dashed border-slate-300 pb-2 mb-2 select-none">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-amber-600" />
            <span>Kutipan Lembaran Chat</span>
          </span>
          <span className="flex items-center gap-1 text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
            <Sparkles className="w-2.5 h-2.5 animate-pulse text-rose-500" />
            <span>Total {messages.length} Pesan</span>
          </span>
        </div>

        {/* Small context indicator so they don't lose where they are */}
        <div className="flex justify-between items-center gap-2 mb-1.5">
          <h4 className="text-[11px] font-bold text-[#b45309] uppercase tracking-wider font-mono line-clamp-1 opacity-90">
            {chapter.title}
          </h4>
          <span className="text-[10px] font-mono text-slate-500 italic bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
            {chapter.period}
          </span>
        </div>

        {/* Minimal Search input within the book page */}
        <div className="relative mb-2">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari obrolan..."
            className="w-full text-xs pl-8 pr-3 py-1.5 bg-slate-100/75 border border-slate-300/60 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400 font-medium"
          />
        </div>

        {/* Scrollable chat area inside page */}
        <div className="space-y-3 bg-white/70 border border-slate-200/80 rounded-2xl p-2.5 h-[340px] overflow-y-auto shadow-inner custom-scrollbar">
          {paginatedMessages && paginatedMessages.length > 0 ? (
            paginatedMessages.map((msg, i) => {
              const isSelf = isMelfiano(msg.sender);
              return (
                <ChatBubble 
                  key={msg.id || i} 
                  msg={msg} 
                  isSelf={isSelf}
                  maskName={privacyActive}
                />
              );
            })
          ) : (
            <div className="text-center py-16 text-slate-400 italic text-xs">
              {searchQuery ? "Tidak ditemukan obrolan manis dengan kata kunci itu." : "Masa hening yang sepi terekam di sini."}
            </div>
          )}
        </div>
      </div>

      {/* Internal Pagination Controls inside the Book Page */}
      <div className="flex justify-between items-center bg-amber-50/50 hover:bg-amber-50 border border-amber-100/80 rounded-xl p-1.5 select-none transition-colors">
        <button
          onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
          disabled={activePage === 0}
          className="p-1 rounded-lg hover:bg-amber-200/50 disabled:opacity-40 disabled:hover:bg-transparent text-amber-800 cursor-pointer transition-colors"
          title="Halaman Sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="text-[10px] font-bold text-slate-600 font-mono">
          Hal. {activePage + 1} / {totalPages} <span className="opacity-40">|</span> {filteredMessages.length} chat
        </span>

        <button
          onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
          disabled={activePage >= totalPages - 1}
          className="p-1 rounded-lg hover:bg-amber-200/50 disabled:opacity-40 disabled:hover:bg-transparent text-amber-800 cursor-pointer transition-colors"
          title="Halaman Selanjutnya"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Sweet visual footnote indicating physical paper feel */}
      <div className="text-center text-[9px] font-serif text-slate-500 pt-1.5 border-t border-slate-200/60 italic select-none">
        "Kutipan obrolan sakral tanpa rekayasa apa pun"
      </div>
    </div>
  );
}
