import React, { useState, useMemo } from 'react';
import { ChatMessage } from '../types';
import { Search, Heart, MessageSquare, AlertCircle } from 'lucide-react';

interface SearchWordsProps {
  messages: ChatMessage[];
}

export default function SearchWords({ messages }: SearchWordsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const presetWords = ['rahasia', 'wkwk', 'kepo', 'clue', 'salting', 'sayang', 'pondok'];

  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return [];
    
    const cleanTerm = searchTerm.toLowerCase().trim();
    // Filter matching messages
    const results = messages.filter(m => m.message.toLowerCase().includes(cleanTerm));
    
    // Pick up to 5 representative results (safe, clean passages)
    return results.slice(0, 5);
  }, [searchTerm, messages]);

  const totalHits = useMemo(() => {
    if (!searchTerm.trim()) return 0;
    const cleanTerm = searchTerm.toLowerCase().trim();
    return messages.filter(m => m.message.toLowerCase().includes(cleanTerm)).length;
  }, [searchTerm, messages]);

  return (
    <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-200/40 shadow-sm text-slate-800">
      <h3 className="font-serif-book text-xl font-bold flex items-center gap-2 mb-2 text-indigo-950">
        <span className="text-xl">📖</span> Indeks Kata Khas Kita
      </h3>
      <p className="text-slate-600 text-xs mb-4 leading-normal">
        Ketuk stiker atau masukkan kata di bawah untuk membuka frekuensi kenangan manis dan cerita di balik kata-kata unik kita.
      </p>

      {/* Preset Badges (Scrapbook Stickers) */}
      <div className="flex flex-wrap gap-2 mb-4">
        {presetWords.map((word) => {
          const isActive = searchTerm.toLowerCase() === word;
          return (
            <button
              key={word}
              onClick={() => setSearchTerm(word)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 transform active:scale-95 ${
                isActive
                  ? 'bg-amber-500 text-white shadow-md rotate-[-2deg]'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 shadow-xs'
              }`}
            >
              #{word}
            </button>
          );
        })}
      </div>

      {/* Search Input */}
      <div className="relative mb-5">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari kata random... (misal: 'mualaf', 'bunda')"
          className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-white/90 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none focus:border-transparent transition-all shadow-inner text-slate-900 placeholder-slate-400"
        />
        <Search className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
      </div>

      {/* Results Box */}
      {searchTerm.trim() && (
        <div className="space-y-4 animate-fadeIn">
          {/* Hit Counter Badge */}
          <div className="flex items-center justify-between border-b border-dashed border-slate-300/60 pb-2">
            <span className="text-xs font-semibold text-slate-500 font-sans uppercase">Catatan Frekuensi</span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-mono text-xs font-bold">
              Terucap {totalHits} kali!
            </span>
          </div>

          {/* Matches list */}
          {searchResults.length > 0 ? (
            <div className="space-y-3">
              {searchResults.map((res, i) => {
                const isSelf = res.sender.toLowerCase().includes('melfi') || 
                               res.sender.toLowerCase().includes('fajar') || 
                               res.sender.toLowerCase().includes('melfano');
                return (
                  <div 
                    key={res.id || i} 
                    className="p-3 bg-white/75 border border-slate-100 rounded-xl shadow-xs hover:bg-white transition-colors"
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <span className={`text-[10px] uppercase font-bold tracking-wider ${isSelf ? 'text-violet-600' : 'text-rose-600'}`}>
                        {isSelf ? 'Melfiano' : 'Agista'}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400">
                        {res.date}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-800 leading-relaxed italic">
                      "{res.message}"
                    </p>
                  </div>
                );
              })}
              {totalHits > 5 && (
                <p className="text-[10px] text-slate-400 italic text-center pt-1">
                  *Menampilkan 5 dari total {totalHits} contoh pesan yang aman.
                </p>
              )}
            </div>
          ) : (
            <div className="p-5 text-center bg-white/40 border border-slate-200/50 rounded-xl">
              <span className="text-2xl mb-1 block">🍃</span>
              <p className="text-xs text-slate-500 font-medium">
                Kata ini belum terekam dalam ingatan chat kita. Coba cari kata lain!
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
