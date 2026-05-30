import React from 'react';
import { ChatStats } from '../types';
import { Sparkles, Calendar, Clock, Trophy, Ban, RefreshCw, BarChart2 } from 'lucide-react';

interface FunStatsProps {
  stats: ChatStats;
}

export default function FunStats({ stats }: FunStatsProps) {
  // Find who is the most talkative
  let loudestSender = 'Tidak terdeteksi';
  let maxMsgs = 0;
  Object.entries(stats.messagePerSender || {}).forEach(([sender, count]) => {
    if (count > maxMsgs) {
      maxMsgs = count;
      loudestSender = sender;
    }
  });

  // Calculate percentage of talkativeness
  const total = stats.totalMessages || 1;
  const selfCount = Object.entries(stats.messagePerSender).find(([s]) => 
    s.toLowerCase().includes('melfi') || s.toLowerCase().includes('fajar') || s.toLowerCase().includes('melfano')
  )?.[1] || 0;
  const partnerCount = Object.entries(stats.messagePerSender).find(([s]) => 
    s.toLowerCase().includes('agista') || s.toLowerCase().includes('gista')
  )?.[1] || 0;

  const selfPercent = Math.round((selfCount / total) * 100);
  const partnerPercent = Math.round((partnerCount / total) * 100);

  return (
    <div className="space-y-6 text-slate-800 p-1">
      {/* Decorative Scrapbook Header */}
      <div className="text-center relative">
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-2xl animate-spin hover:animate-ping opacity-60">
          ✨
        </div>
        <h2 className="font-serif-book text-2xl font-bold text-indigo-950 mt-2">
          Halaman Bonus: Statistik Receh
        </h2>
        <p className="text-xs text-slate-500 italic mt-1 font-journal text-base">
          “Ketika seluruh ketikan dikonversi menjadi barisan angka jenaka.”
        </p>
      </div>

      {/* Primary Bento Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Card 1: Volume */}
        <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/50 relative overflow-hidden flex flex-col justify-between shadow-xs">
          <div>
            <span className="text-xs font-semibold text-amber-800 uppercase tracking-widest block mb-1">
              Volume Memori
            </span>
            <span className="text-3xl font-extrabold text-slate-900 block font-mono">
              {stats.totalMessages.toLocaleString()}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">
            Total pesan terkirim sejak awal mula menyapa di semesta chat.
          </p>
          <div className="absolute right-3 bottom-3 text-3xl opacity-20">💬</div>
        </div>

        {/* Card 2: Peak Connection */}
        <div className="p-4 rounded-2xl bg-violet-50/60 border border-violet-200/50 relative overflow-hidden flex flex-col justify-between shadow-xs">
          <div>
            <span className="text-xs font-semibold text-violet-800 uppercase tracking-widest block mb-1">
              Jam Puncak Saling Sapa
            </span>
            <span className="text-2xl font-bold text-slate-900 block font-serif-book">
              {stats.peakHour || "19:00 PM"}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">
            Waktu teraktif di mana tawa dan rahasia meluncur paling deras.
          </p>
          <div className="absolute right-3 bottom-3 text-3xl opacity-20">⏰</div>
        </div>

        {/* Card 3: Start Time */}
        <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-200/50 shadow-xs relative overflow-hidden">
          <span className="text-xs font-semibold text-sky-800 uppercase tracking-widest block mb-1">
            Hari Pertama Bersapa
          </span>
          <span className="text-base font-bold text-slate-800 block font-sans">
            {stats.startDate || "2/24/23"}
          </span>
          <p className="text-[11px] text-slate-500 mt-1">
            Awal mula tanya-tanya polos di gerbang sekolah.
          </p>
        </div>

        {/* Card 4: Last Message */}
        <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200/50 shadow-xs relative overflow-hidden">
          <span className="text-xs font-semibold text-rose-800 uppercase tracking-widest block mb-1">
            Materi Terakhir
          </span>
          <span className="text-base font-bold text-slate-800 block font-sans">
            {stats.endDate || "30 Mei 2026"}
          </span>
          <p className="text-[11px] text-slate-500 mt-1">
            Ucap perpisahan hangat sebelum ia kembali.
          </p>
        </div>
      </div>

      {/* Speech Density (Loudest sender - Custom drawing bar) */}
      <div className="p-4 rounded-2xl border border-slate-200 bg-white/80 shadow-xs">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1">
          <BarChart2 className="w-3.5 h-3.5 text-indigo-600" />
          <span>Tingkat Kerecehan Percakapan</span>
        </h4>
        
        <div className="space-y-3">
          {/* Melfiano Bar */}
          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span className="text-violet-700">Melfiano (Aku)</span>
              <span>{selfPercent}% ({selfCount} msg)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div className="bg-violet-500 h-full rounded-full transition-all duration-1000" style={{ width: `${selfPercent}%` }} />
            </div>
          </div>

          {/* Gista Bar */}
          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <span className="text-rose-700">Agista (Dia)</span>
              <span>{partnerPercent}% ({partnerCount} msg)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div className="bg-rose-400 h-full rounded-full transition-all duration-1000" style={{ width: `${partnerPercent}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Note of Funny Labels */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 shadow-inner relative" style={{ fontFamily: "'Caveat', cursive" }}>
        <h4 className="text-xl font-bold text-yellow-950 mb-3 border-b border-yellow-200 pb-1 flex items-center gap-1.5 font-sans text-sm tracking-widest uppercase">
          🏆 Tinjauan Utama Cerita
        </h4>
        <div className="grid grid-cols-2 gap-2 text-lg md:text-xl font-medium text-yellow-900 leading-normal">
          <div>📌 <span className="font-sans text-[11px] font-bold text-yellow-700 uppercase block">Mode Teraktif</span> Saling Kepo</div>
          <div>🛡️ <span className="font-sans text-[11px] font-bold text-yellow-700 uppercase block">Strategi Utama</span> Kasih Clue</div>
          <div>🚫 <span className="font-sans text-[11px] font-bold text-yellow-700 uppercase block">Musuh Terbesar</span> Jawaban Langsung</div>
          <div>🔥 <span className="font-sans text-[11px] font-bold text-yellow-700 uppercase block">Staf Terajin</span> Detektif Inisial</div>
          <div>⌛ <span className="font-sans text-[11px] font-bold text-yellow-700 uppercase block">Status Cerita</span> Belum Selesai</div>
          <div>📈 <span className="font-sans text-[11px] font-bold text-yellow-700 uppercase block">Bab Tertebal</span> Mei 2026</div>
        </div>

        {/* Small push pin effect */}
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-red-500 shadow-sm border border-red-600 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-red-200" />
        </div>
      </div>

      {/* Keyword occurrences metrics */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Sandi & Kata Kunci Terbanyak
        </h4>
        <div className="flex flex-wrap gap-2">
          {Object.entries(stats.keywordCounts).map(([kw, count]) => (
            <div 
              key={kw} 
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2 text-xs font-medium"
            >
              <span className="text-slate-400">#</span>
              <span className="text-slate-700 font-semibold capitalize">{kw}</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-mono text-[10px] font-bold">
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
