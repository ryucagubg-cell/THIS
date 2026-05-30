import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, BookOpen, AlertCircle } from 'lucide-react';

interface BookPageProps {
  currentPage: number;
  totalPageCount: number;
  onPageChange: (index: number) => void;
  children: React.ReactNode; // Content matching the active view
  onPrev: () => void;
  onNext: () => void;
}

export default function BookPage({
  currentPage,
  totalPageCount,
  onPageChange,
  children,
  onPrev,
  onNext
}: BookPageProps) {
  const [isMobile, setIsMobile] = useState(false);

  // Responsive listener for mobile vs desktop dual screen view
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto px-2 select-text relative">
      {/* Upper Book Ribbon / Bookmark indicator */}
      <div className="absolute -top-12 left-12 h-16 w-6 bg-amber-600 rounded-b-md shadow-sm z-30 transition-all hidden md:block" />

      {/* Main Outer Book Binder Jacket */}
      <div 
        className="w-full rounded-[24px] bg-[#111827] p-3 md:p-6 shadow-2xl relative border border-gray-800"
        style={{
          boxShadow: '0 50px 100px -20px rgba(0,0,0,0.8), inset 0 2px 20px -2px rgba(255,255,255,0.05)'
        }}
      >
        {/* Subtle cloth-like cover padding and golden corners */}
        <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-amber-500/40 rounded-tl-lg pointer-events-none" />
        <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-amber-500/40 rounded-tr-lg pointer-events-none" />
        <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-amber-500/40 rounded-bl-lg pointer-events-none" />
        <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-amber-500/40 rounded-br-lg pointer-events-none" />

        {/* Real book binding spine details on desktop */}
        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-4 bg-[#090d16] z-20 hidden lg:block shadow-inner" />

        {/* Inner page paper frame */}
        <div className="w-full min-h-[580px] md:min-h-[660px] rounded-xl overflow-hidden relative flex bg-[#fcfaf2]">
          {children}
        </div>
      </div>

      {/* Bottom Page Navigation Triggers */}
      <div className="flex justify-between items-center mt-6 px-4">
        {/* Left Back Arrow */}
        <button
          onClick={onPrev}
          disabled={currentPage === 0}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-full border bg-[#111827] text-amber-150 border-amber-500/20 active:scale-95 transition-all shadow-md ${
            currentPage === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-amber-950/20 hover:text-white hover:border-amber-500/40'
          }`}
          id="btn-prev-page"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>

        {/* Floating Page indicator stamp */}
        <div className="px-4 py-1.5 rounded-full bg-slate-900/40 border border-slate-700/30 text-amber-100/70 font-mono text-[11px]">
          Halaman {currentPage + 1} / {totalPageCount}
        </div>

        {/* Right Next Arrow */}
        <button
          onClick={onNext}
          disabled={currentPage === totalPageCount - 1}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-full border bg-[#111827] text-amber-150 border-amber-500/20 active:scale-95 transition-all shadow-md ${
            currentPage === totalPageCount - 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-amber-950/20 hover:text-white hover:border-amber-500/40'
          }`}
          id="btn-next-page"
        >
          <span>Lanjut</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Small touch note warning */}
      <p className="text-center text-[10px] text-slate-500 mt-4 leading-normal hidden md:block">
        💡 Gunakan Tombol "Lanjut" atau Klik Daftar Isi di dalam Buku untuk menelusuri lembar kenangan cerita.
      </p>
    </div>
  );
}
