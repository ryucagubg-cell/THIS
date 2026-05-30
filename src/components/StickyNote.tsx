import React from 'react';

interface StickyNoteProps {
  content: string;
  color?: 'yellow' | 'pink' | 'blue' | 'accent' | 'tan';
  rotation?: string;
  title?: string;
}

export default function StickyNote({
  content,
  color = 'yellow',
  rotation = 'rotate-1',
  title = 'Catatan Pinggir'
}: StickyNoteProps) {
  const bgColors = {
    yellow: 'bg-amber-100 text-amber-900 border-amber-200/50 shadow-amber-950/20',
    pink: 'bg-rose-100 text-rose-900 border-rose-250/50 shadow-rose-950/20',
    blue: 'bg-sky-100 text-sky-900 border-sky-200/50 shadow-sky-950/20',
    accent: 'bg-fuchsia-100 text-fuchsia-900 border-fuchsia-200/50 shadow-fuchsia-950/20',
    tan: 'bg-amber-50 text-amber-900 border-amber-200/40 shadow-amber-950/20'
  };

  return (
    <div 
      className={`p-4 rounded-sm border-l-4 shadow-md transition-all duration-300 hover:scale-103 hover:shadow-lg ${bgColors[color]} ${rotation} w-full max-w-[280px] mx-auto`}
      style={{ fontFamily: "'Caveat', cursive" }}
    >
      <div className="flex items-center gap-1.5 mb-1.5 opacity-85">
        <span className="w-2 h-2 rounded-full bg-slate-400/50"></span>
        <span className="text-xs tracking-wider uppercase font-bold text-slate-500/80 font-sans">{title}</span>
      </div>
      <p className="text-lg md:text-xl leading-snug font-medium">
        {content}
      </p>
      
      {/* Tape decoration effect */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-14 h-4 bg-white/45 backdrop-blur-[1px] border border-white/20 rotate-[-2deg] shadow-sm pointer-events-none" />
    </div>
  );
}
