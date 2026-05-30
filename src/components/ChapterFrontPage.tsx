import React from 'react';
import { ChapterData } from '../types';
import StickyNote from './StickyNote';
import { Heart, Lock, Key, Compass, Moon, Sparkles, Smile, MessageCircle } from 'lucide-react';

interface ChapterFrontPageProps {
  chapter: ChapterData;
}

export default function ChapterFrontPage({ chapter }: ChapterFrontPageProps) {
  const getMoodDecoration = () => {
    switch (chapter.moodTag) {
      case 'kepo mode':
        return { icon: <Compass className="w-4 h-4 text-sky-600" />, bg: 'bg-sky-50 text-sky-800 border-sky-200', text: '🔍 Mode Saling Kepo' };
      case 'rahasia mode':
        return { icon: <Lock className="w-4 h-4 text-amber-600" />, bg: 'bg-amber-50 text-amber-800 border-amber-200', text: '🤫 Status: Dirahasiakan' };
      case 'detektif dadakan':
        return { icon: <Key className="w-4 h-4 text-blue-600" />, bg: 'bg-blue-50 text-blue-800 border-blue-200', text: '🕵️‍♀️ Agen Rahasia' };
      case 'salting tipis':
        return { icon: <Heart className="w-4 h-4 text-rose-600 fill-rose-600/10" />, bg: 'bg-rose-50 text-rose-800 border-rose-200', text: '😳 Terdeteksi Salting' };
      case 'jeda sebentar':
        return { icon: <Moon className="w-4 h-4 text-indigo-600" />, bg: 'bg-indigo-50 text-indigo-800 border-indigo-200', text: '🌙 Jeda yang Hening' };
      case 'ramai lagi':
        return { icon: <RefreshCwIcon className="w-4 h-4 text-emerald-600" />, bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', text: '⚡ Kembali Berisik' };
      case 'bab paling tebal':
        return { icon: <Sparkles className="w-4 h-4 text-fuchsia-600" />, bg: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200', text: '📖 Kenangan Indah' };
      case 'sebelum balik pondok':
        return { icon: <Smile className="w-4 h-4 text-orange-600" />, bg: 'bg-orange-50 text-orange-850 border-orange-200', text: '🕊️ Perpisahan Hangat' };
      default:
        return { icon: <MessageCircle className="w-4 h-4 text-slate-600" />, bg: 'bg-slate-50 text-slate-800 border-slate-200', text: '💬 Bagian Cerita Kuno' };
    }
  };

  const decor = getMoodDecoration();

  return (
    <div className="space-y-4 text-slate-800 p-2 h-full flex flex-col justify-between">
      <div>
        {/* Chapter Metatag bar */}
        <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-xs ${decor.bg}`}>
            {decor.icon}
            <span>{decor.text}</span>
          </span>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 bg-slate-200/50 px-2 py-0.5 rounded">
            📅 {chapter.period}
          </span>
        </div>

        {/* Chapter Title */}
        <h2 className="font-serif-book text-2xl md:text-3xl font-extrabold text-[#d97706] leading-tight mt-1">
          {chapter.title}
        </h2>
        
        {chapter.subTitle && (
          <p className="text-xs text-rose-600 font-semibold tracking-wide italic mt-1.5 font-ans">
            {chapter.subTitle}
          </p>
        )}

        {/* Dropcap Elegant Journal Narrative Panel - HIGH contrast slate-800 */}
        <div className="my-5 p-5 rounded-2xl bg-amber-50/30 border border-amber-200/40 shadow-xs relative leading-relaxed text-justify">
          <div className="absolute top-2 right-3 text-2xl opacity-10 select-none">✍️</div>
          <p className="text-slate-800 text-sm md:text-base leading-relaxed text-justify first-letter:text-5xl first-letter:font-serif first-letter:font-black first-letter:text-amber-700 first-letter:float-left first-letter:mr-2 font-medium">
            {chapter.narrative}
          </p>
        </div>

        {/* Dynamic Chapter Visual Separator */}
        <div className="flex items-center gap-2 px-1 text-slate-400 opacity-50">
          <div className="flex-1 border-t border-dashed border-slate-300" />
          <span className="text-xs">📜</span>
          <div className="flex-1 border-t border-dashed border-slate-300" />
        </div>
      </div>

      {/* Retro Sticky Note element at bottom */}
      <div className="pb-3 flex justify-end">
        <StickyNote
          content={chapter.stickyNote}
          color={getStickyColor(chapter.moodTag)}
          rotation={getRandomRotation(chapter.id)}
          title="Diary Kecil"
        />
      </div>
    </div>
  );
}

function RefreshCwIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
      <path d="M3 3v5h5"/>
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
      <path d="M16 16h5v5"/>
    </svg>
  );
}

function getStickyColor(tag: string): 'yellow' | 'pink' | 'blue' | 'accent' | 'tan' {
  if (tag === 'salting tipis') return 'pink';
  if (tag === 'rahasia mode' || tag === 'detektif dadakan') return 'yellow';
  if (tag === 'jeda sebentar') return 'blue';
  if (tag === 'bab paling tebal') return 'accent';
  return 'tan';
}

function getRandomRotation(id: number): string {
  const rot = ['rotate-1', 'rotate-[-1deg]', 'rotate-2', 'rotate-[-2deg]', 'rotate-0'];
  return rot[id % rot.length];
}
