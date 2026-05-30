import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Sparkles, Heart } from 'lucide-react';

interface BookCoverProps {
  onOpen: () => void;
  messagesCount: number;
}

export default function BookCover({ onOpen, messagesCount }: BookCoverProps) {
  const stickers = ['rahasia', 'wkwk', 'kepo', 'clue', 'salting'];

  return (
    <div className="w-full h-full flex flex-col justify-between p-6 sm:p-10 text-slate-800 text-center relative overflow-hidden bg-[#fcfaf2] bg-radial from-[#fcfaf2] to-[#efe9d3]">
      {/* Upper Sparkles */}
      <div className="flex justify-center gap-1 opacity-70 mt-4">
        <Sparkles className="w-5 h-5 text-amber-600 animate-pulse" />
        <span className="text-[10px] tracking-widest uppercase font-bold text-slate-500 font-sans">
          Sebuah Antologi Kenangan
        </span>
        <Sparkles className="w-5 h-5 text-amber-600 animate-pulse" />
      </div>

      {/* Main Typography Block */}
      <div className="space-y-4 my-auto relative z-10">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="relative inline-block"
        >
          <h1 className="font-serif-book text-4xl sm:text-5xl md:text-6xl font-black text-[#111827] tracking-tight leading-none drop-shadow-xs">
            Buku Kecil <br className="xs:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d97706] via-[#b45309] to-[#111827]">
              Tentang Kita
            </span>
          </h1>
          
          {/* Heart icon on title */}
          <Heart className="absolute -top-3 -right-2 text-amber-600 fill-amber-600 w-5 h-5 animate-bounce drop-shadow" />
        </motion.div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="font-serif-book text-base md:text-lg text-slate-700 italic px-4 max-w-lg mx-auto font-medium"
        >
          “Dari rahasia, wkwk, clue, sampai cerita yang ternyata panjang.”
        </motion.p>

        {/* Info stats badge */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="inline-block px-4 py-2 rounded-xl bg-[#111827] text-[#fcfaf2] text-xs font-mono font-bold shadow-md tracking-wider border border-slate-700/20"
        >
          📚 {messagesCount.toLocaleString()} Baris Chat Terekam
        </motion.div>

        {/* Footnote */}
        <p className="text-[10px] text-slate-400/80 uppercase font-bold tracking-widest max-w-xs mx-auto">
          Dibuat dari potongan chat kuno yang ternyata lebih panjang dari yang dikira.
        </p>
      </div>

      {/* Interactive Sticker Badges (Scrapbook stickers) */}
      <div className="flex flex-wrap justify-center gap-3 my-6 max-w-md mx-auto">
        {stickers.map((stiker, index) => {
          const rotations = ['rotate-[-6deg]', 'rotate-[4deg]', 'rotate-[-3deg]', 'rotate-[8deg]', 'rotate-[-8deg]'];
          const colors = [
            'bg-rose-100 text-rose-800 border-rose-250',
            'bg-amber-100 text-amber-800 border-amber-250',
            'bg-indigo-100 text-indigo-800 border-indigo-250',
            'bg-teal-100 text-teal-800 border-teal-250',
            'bg-purple-100 text-purple-800 border-purple-250'
          ];
          return (
            <motion.span
              whileHover={{ scale: 1.1, rotate: 0 }}
              key={stiker}
              className={`px-3 py-1 border text-[11px] font-extrabold uppercase tracking-widest rounded-md shadow-xs ${rotations[index % rotations.length]} ${colors[index % colors.length]}`}
            >
              #{stiker}
            </motion.span>
          );
        })}
      </div>

      {/* Open Book Illustration in pure CSS/SVG */}
      <div className="my-2 flex justify-center opacity-65">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 text-indigo-950 stroke-[1.2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>

      {/* Buka Buku Call to Action */}
      <div className="mb-4 z-10">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpen}
          className="px-8 py-3.5 rounded-full text-white font-extrabold shadow-lg tracking-widest uppercase text-sm bg-gradient-to-r from-[#111827] to-[#1f2937] hover:opacity-95 active:opacity-100 border border-amber-500/20 flex items-center gap-2 mx-auto"
        >
          <BookOpen className="w-4 h-4 text-amber-500 stroke-[2.5]" />
          <span>Buka Buku</span>
        </motion.button>
      </div>

      {/* Floating Background Bubble Elements */}
      <div className="absolute -top-12 -left-12 w-36 h-36 rounded-full bg-amber-500/5 blur-xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-36 h-36 rounded-full bg-amber-500/10 blur-xl pointer-events-none" />
    </div>
  );
}
