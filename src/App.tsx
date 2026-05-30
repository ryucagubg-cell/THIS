import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { parseWhatsAppChat } from './utils/parseWhatsAppChat';
import { analyzeChat, groupMessagesIntoChapters } from './utils/analyzeChat';
import { anonymizeMessages } from './utils/privacy';
import { FALLBACK_CHAT_RAW } from './data/fallbackStory';
import { ChatMessage, ChatStats, ChapterData, ArchiveLetter } from './types';

import BookCover from './components/BookCover';
import BookPage from './components/BookPage';
import TableOfContents from './components/TableOfContents';
import ChapterFrontPage from './components/ChapterFrontPage';
import ChapterChatPage from './components/ChapterChatPage';
import FunStats from './components/FunStats';
import SearchWords from './components/SearchWords';
import SecretButton from './components/SecretButton';

import { 
  FileText, Upload, Eye, EyeOff, Volume2, VolumeX, Mail, 
  ChevronLeft, ChevronRight, Lock, BookOpen, Clock, Heart, Sparkles, BookCheck,
  Feather, Trash2, X, Send
} from 'lucide-react';

const pageCurlVariants = {
  initial: (dir: 'next' | 'prev') => ({
    rotateY: dir === 'next' ? 42 : -42,
    skewY: dir === 'next' ? 3 : -3,
    x: dir === 'next' ? 80 : -80,
    opacity: 0,
    scale: 0.96,
  }),
  animate: {
    rotateY: 0,
    skewY: 0,
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 90,
      damping: 15,
      mass: 0.7
    }
  },
  exit: (dir: 'next' | 'prev') => ({
    rotateY: dir === 'next' ? -42 : 42,
    skewY: dir === 'next' ? -3 : 3,
    x: dir === 'next' ? -80 : 80,
    opacity: 0,
    scale: 0.96,
    transition: {
      duration: 0.35,
      ease: "easeInOut"
    }
  })
};

export default function App() {
  const [rawText, setRawText] = useState<string>(FALLBACK_CHAT_RAW);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [privacyMode, setPrivacyMode] = useState<boolean>(false);
  const [selfName, setSelfName] = useState<string>('Aku');
  const [partnerName, setPartnerName] = useState<string>('Dia');
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isBookClosed, setIsBookClosed] = useState<boolean>(false);
  
  // Custom states for 3D page turns and memory letters
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [customLetters, setCustomLetters] = useState<ArchiveLetter[]>([]);
  const [activeLetter, setActiveLetter] = useState<ArchiveLetter | null>(null);
  const [isWritingLetter, setIsWritingLetter] = useState<boolean>(false);

  // Form states for creating a new letter
  const [newLetterSender, setNewLetterSender] = useState<string>('Melfiano');
  const [newLetterTitle, setNewLetterTitle] = useState<string>('');
  const [newLetterMood, setNewLetterMood] = useState<string>('💌 Rindu Mendalam');
  const [newLetterContent, setNewLetterContent] = useState<string>('');

  // Audio state
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Parse chat whenever rawText changes
  useEffect(() => {
    if (rawText) {
      const parsed = parseWhatsAppChat(rawText);
      setMessages(parsed);
    }
  }, [rawText]);

  // Compute stats and chapters dynamically
  const stats: ChatStats = useMemo(() => {
    return analyzeChat(messages);
  }, [messages]);

  const chapters: ChapterData[] = useMemo(() => {
    return groupMessagesIntoChapters(messages);
  }, [messages]);

  // Apply privacy replacement rules on active messages rendered in chapters
  const sanitizedMessages = useMemo(() => {
    return anonymizeMessages(messages, privacyMode, selfName, partnerName);
  }, [messages, privacyMode, selfName, partnerName]);

  const sanitizedChapters: ChapterData[] = useMemo(() => {
    return groupMessagesIntoChapters(sanitizedMessages);
  }, [sanitizedMessages]);

  const bookPages = useMemo(() => {
    const list: any[] = [];
    
    // Page 0 (dummy, so index matches pageIndex)
    list.push({ type: 'cover', pageNumber: 0 });
    
    // Page 1: Opening
    list.push({
      type: 'opening',
      pageNumber: 1,
      title: 'Sebelum Kamu Balik Pondok...',
    });
    
    // Page 2: Table of Contents
    list.push({
      type: 'toc',
      pageNumber: 2,
    });
    
    // Generate pages for each chapter
    sanitizedChapters.forEach((chapter, chapIdx) => {
      // Front page
      list.push({
        type: 'chapter_front',
        pageNumber: list.length,
        chapterIndex: chapIdx,
        chapter,
      });

      // Exactly 1 Chat Page for the entire chapter! We will paginate internally inside the page
      list.push({
        type: 'chapter_chat',
        pageNumber: list.length,
        chapterIndex: chapIdx,
        chapter,
        messages: chapter.messages || [],
      });
    });
    
    // Stats page
    list.push({
      type: 'stats',
      pageNumber: list.length,
    });
    
    // Epilogue page
    list.push({
      type: 'epilogue',
      pageNumber: list.length,
    });
    
    // Keep total count even
    if ((list.length - 1) % 2 !== 0) {
      list.push({
        type: 'blank',
        pageNumber: list.length,
      });
    }
    
    return list;
  }, [sanitizedChapters]);

  // Web Audio Context Synthesizer (Warm ambient pad synth chimes)
  const toggleAmbientMusic = () => {
    if (isMuted) {
      try {
        if (!audioCtxRef.current) {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        // Create oscillator for sweet warm resonant pad hum
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(146.83, ctx.currentTime); // D3 (warm frequency)

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, ctx.currentTime);
        filter.Q.setValueAtTime(1, ctx.currentTime);

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 2); // Soft volume transition

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start();

        // Save reference to shut down or modify frequency later
        oscRef.current = osc;
        gainRef.current = gain;
        setIsMuted(false);
      } catch (err) {
        console.warn('Audio context initialization failed:', err);
      }
    } else {
      stopAmbientMusic();
    }
  };

  const stopAmbientMusic = () => {
    if (oscRef.current && gainRef.current && audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      gainRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
      setTimeout(() => {
        oscRef.current?.stop();
        oscRef.current?.disconnect();
        gainRef.current?.disconnect();
        oscRef.current = null;
        gainRef.current = null;
      }, 600);
    }
    setIsMuted(true);
  };

  useEffect(() => {
    return () => {
      stopAmbientMusic();
    };
  }, []);

  // Desktop Pairing index math:
  // indices:
  // 0: Cover
  // (Let's make currentPageIndex go by 2-pages on desktop, or simple sequential indices)
  // Let's use simple single index state, but inside BookPage we render dual columns on desktop!
  const isDesktopTwoPage = () => {
    return window.innerWidth >= 1024;
  };

  const handlePrev = () => {
    setDirection('prev');
    if (currentPageIndex > 0) {
      if (window.innerWidth >= 1024 && currentPageIndex > 1) {
        // Decrement by 2 pages in desktop face-to-face mode
        // 0(Cover) -> 1&2 -> 3&4 -> etc.
        if (currentPageIndex === 1) {
          setCurrentPageIndex(0);
        } else {
          setCurrentPageIndex(Math.max(0, currentPageIndex - 2));
        }
      } else {
        setCurrentPageIndex(currentPageIndex - 1);
      }
    }
  };

  const handleNext = () => {
    setDirection('next');
    const maxIndex = bookPages.length - 1;
    if (currentPageIndex < maxIndex) {
      if (window.innerWidth >= 1024 && currentPageIndex === 0) {
        setCurrentPageIndex(1);
      } else if (window.innerWidth >= 1024) {
        setCurrentPageIndex(Math.min(maxIndex, currentPageIndex + 2));
      } else {
        setCurrentPageIndex(currentPageIndex + 1);
      }
    }
  };

  const jumpToPage = (targetIdx: number) => {
    setDirection(targetIdx > currentPageIndex ? 'next' : 'prev');
    setCurrentPageIndex(targetIdx);
  };

  // Archive letters default blueprints
  const archives: ArchiveLetter[] = [
    {
      id: 'l1',
      date: '17 Mei 2023',
      sender: 'Melfiano',
      title: 'Kekacauan Ulang Tahun & Perasaan Baru',
      content: 'Selamat ulang tahun melfiano yang ke-15 kata Gista sewaktu mei kemaren. Dia bilang ke aku nakal dikit, padahal aku lagi ga ngapa-ngapain. Aku cuma bingung pas disuruh denger drakor kesukaan dia. Sifatnya lucu beralasan nulis al qur’an sampe sesegukan, gemes banget.',
      mood: '💌 Manis & Lucu'
    },
    {
      id: 'l2',
      date: '18 Oktober 2025',
      sender: 'Sv Agista',
      title: 'Musibah Soklin & Kamar Rawat Inap Sidoarjo',
      content: 'Bisa-bisanya meminum Soklin pewangi pakaian yang dicampur air, terus terdampar di IGD Gresik deket pondok. Di situlah Melfi nanya cemas apa lagi nanya no gista buat dapet izin ortu. Ada tembok besar beda keyakinan tapi aslinya kita asik tak tertandingi.',
      mood: '🩹 Khawatir tapi Hangat'
    },
    {
      id: 'l3',
      date: '21 Maret 2026',
      sender: 'Gista',
      title: '20K Rupiah & Doa Terindah Anak Pondok',
      content: 'Gista dikirimi duit Dana Kaget 20 ribu rupiah buat perpanjang kontrak. Dia teriak sampe senyam senyum dapet rejeki anak pondok, terus berdoa panjang supaya Melfi sekeluarga rukun dilimpahkan rezeki luas samudra. Panggilan Ayah Melfin & Bunda Gista saingan Lee Jeno.',
      mood: '💖 Haru & Bahagia'
    }
  ];

  // Synchronize localStorage with custom letters
  useEffect(() => {
    const stored = localStorage.getItem('buku_surat_kenangan_v2');
    if (stored) {
      try {
        setCustomLetters(JSON.parse(stored));
      } catch (err) {
        setCustomLetters(archives);
      }
    } else {
      setCustomLetters(archives);
      localStorage.setItem('buku_surat_kenangan_v2', JSON.stringify(archives));
    }
  }, []);

  const handleCreateLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLetterTitle.trim() || !newLetterContent.trim()) return;

    const newLetter: ArchiveLetter = {
      id: `letter-${Date.now()}`,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      sender: newLetterSender,
      title: newLetterTitle,
      content: newLetterContent,
      mood: newLetterMood
    };

    const updated = [newLetter, ...customLetters];
    setCustomLetters(updated);
    localStorage.setItem('buku_surat_kenangan_v2', JSON.stringify(updated));

    // Reset Form fields
    setNewLetterTitle('');
    setNewLetterContent('');
    setIsWritingLetter(false);
  };

  const handleDeleteLetter = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid pop-up triggering
    const updated = customLetters.filter(l => l.id !== id);
    setCustomLetters(updated);
    localStorage.setItem('buku_surat_kenangan_v2', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#111827] bg-radial from-[#1e293b]/20 to-[#111827] py-8 px-4 flex flex-col justify-between overflow-x-hidden text-slate-100 relative">
      
      {/* Upper Navigation panel */}
      <header className="max-w-6xl w-full mx-auto flex justify-between items-center mb-8 flex-wrap gap-4 z-45">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#d97706] to-[#b45309] flex items-center justify-center shadow-lg shadow-amber-950/40">
            <span className="text-xl">✨</span>
          </div>
          <div>
            <h1 className="font-serif-book text-lg font-bold text-slate-50 uppercase tracking-widest leading-none">
              Buku Tentang Kita
            </h1>
            <span className="text-[10px] font-mono tracking-widest text-[#d97706]/90 uppercase font-semibold">
              Antologi Kisah & Memoar Melfiano & Agista
            </span>
          </div>
        </div>

        {/* Action Panel: Music synth, Privacy mask */}
        <div className="flex items-center gap-2 flex-wrap text-xs md:text-sm">
          {/* Unmute/Mute synth ambient pad */}
          <button
            onClick={toggleAmbientMusic}
            className={`p-2.5 rounded-full border transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer ${
              isMuted 
                ? 'bg-slate-900/60 border-slate-700/50 text-slate-400' 
                : 'bg-emerald-950/50 border-emerald-600/30 text-emerald-300'
            }`}
            title="Nyalakan Musik Latar Syahdu"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 animate-bounce" />}
            <span className="hidden sm:inline font-semibold text-xs">Ambient Pad</span>
          </button>

          {/* Privacy Replacement names toggler */}
          <button
            onClick={() => setPrivacyMode(!privacyMode)}
            className={`p-2.5 rounded-full border transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer ${
              privacyMode 
                ? 'bg-amber-950/50 border-amber-600/30 text-amber-300 font-bold' 
                : 'bg-slate-900/60 border-slate-700/50 text-slate-400'
            }`}
            title="Samarkan nama asli"
          >
            {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="hidden sm:inline font-semibold text-xs">Mode Samaran ({privacyMode ? 'Aktif' : 'Mati'})</span>
          </button>
        </div>
      </header>

      {/* Main Page Layout Wrapper */}
      <main className="my-auto py-4 relative z-30">
        {isBookClosed ? (
          /* Tutup buku screen view */
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl mx-auto rounded-3xl p-8 bg-[#181227] border border-rose-300/10 shadow-2xl text-center relative overflow-hidden"
          >
            {/* Ambient sparks */}
            <div className="absolute top-4 left-4 text-slate-400/20 text-3xl select-none pointer-events-none">🌙</div>
            <div className="absolute bottom-4 right-4 text-slate-400/20 text-3xl select-none pointer-events-none">✨</div>

            <div className="w-20 h-20 bg-gradient-to-tr from-rose-500 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
              <BookCheck className="w-10 h-10 text-white stroke-[2]" />
            </div>

            <h2 className="font-serif-book text-3xl font-black text-rose-300 mb-3">
              Buku Ditutup
            </h2>
            <p className="text-slate-300 text-base leading-relaxed mb-6 font-semibold">
              “Jaga diri baik-baik di pondok ya, Gista. Sampai ketemu di halaman berikutnya. Ceritanya belum harus selesai.”
            </p>

            <button
              onClick={() => {
                jumpToPage(0);
                setIsBookClosed(false);
              }}
              className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-full transition-all text-sm shadow inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Buka Buku Lagi</span>
            </button>
          </motion.div>
        ) : (
          /* Book rendering */
          <div className="transition-all duration-500">
            {currentPageIndex === 0 ? (
              /* Cover View with binder around */
              <BookPage 
                currentPage={0} 
                totalPageCount={bookPages.length} 
                onPageChange={jumpToPage}
                onPrev={handlePrev}
                onNext={handleNext}
              >
                <BookCover 
                  onOpen={() => jumpToPage(1)} 
                  messagesCount={messages.length} 
                />
              </BookPage>
            ) : (
              /* Double pages rendering inside Binder frame */
              <BookPage 
                currentPage={currentPageIndex} 
                totalPageCount={bookPages.length} 
                onPageChange={jumpToPage}
                onPrev={handlePrev}
                onNext={handleNext}
              >
                <div className="w-full h-full relative overflow-hidden flex flex-col lg:flex-row bg-[#fcfaf2]">
                  
                  {/* Sweep transition overlay (Simulated page turn fold) */}
                  <AnimatePresence mode="popLayout">
                    <motion.div
                      key={`glare-${currentPageIndex}`}
                      initial={{ x: direction === 'next' ? '120%' : '-120%', opacity: 0 }}
                      animate={{ 
                        x: direction === 'next' ? '-120%' : '120%', 
                        opacity: [0, 0.45, 0.15, 0] 
                      }}
                      transition={{ duration: 0.65, ease: [0.25, 1, 0.5, 1] }}
                      className="absolute inset-y-0 w-3/4 pointer-events-none z-50 bg-gradient-to-r from-transparent via-[#ffffffbf] to-transparent shadow-[15px_0_35px_rgba(0,0,0,0.1),_inset_-15px_0_35px_rgba(0,0,0,0.05)] border-r border-[#ffffff30] mix-blend-overlay rotate-[5deg] origin-top"
                    />
                  </AnimatePresence>

                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={currentPageIndex}
                      custom={direction}
                      variants={pageCurlVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="w-full h-full flex flex-col lg:flex-row relative origin-center bg-[#fcfaf2] z-40"
                      style={{ perspective: 1200 }}
                    >
                      {/* Left Facing Page */}
                      <div className="flex-1 p-5 sm:p-8 md:p-10 border-b lg:border-b-0 lg:border-r border-slate-300/30 relative paper-texture book-spine-left overflow-y-auto">
                        {renderPageIndex(currentPageIndex, sanitizedChapters, sanitizedMessages)}
                        
                        {/* Left Page Footer Indicator */}
                        <div className="absolute bottom-2 left-6 right-6 flex justify-between items-center border-t border-slate-200/50 pt-1 text-[9px] font-mono text-slate-400 select-none">
                          <span>Halaman {currentPageIndex}</span>
                          <span>Buku Kenangan Kita</span>
                        </div>
                      </div>

                      {/* Right Facing Page (Visible on desktop) */}
                      <div className="flex-1 p-5 sm:p-8 md:p-10 relative paper-texture book-spine-right overflow-y-auto hidden lg:block">
                        {renderPageIndex(Math.min(bookPages.length - 1, currentPageIndex + 1), sanitizedChapters, sanitizedMessages)}
                        
                        {/* Right Page Footer Indicator */}
                        <div className="absolute bottom-2 left-6 right-6 flex justify-between items-center border-t border-slate-200/50 pt-1 text-[9px] font-mono text-slate-400 select-none">
                          <span>Buku Kenangan Kita</span>
                          <span>Halaman {Math.min(bookPages.length - 1, currentPageIndex + 1)}</span>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </BookPage>
            )}
          </div>
        )}
      </main>

      {/* LUXURIOUS WALNUT DESK: Diary Letter Archives Section at the very bottom */}
      <section className="max-w-6xl w-full mx-auto mt-12 mb-8 bg-[#1a1426] backdrop-blur-md rounded-3xl p-6 md:p-8 border border-amber-500/10 shadow-2xl relative overflow-hidden">
        
        {/* Subtle wood-like panel background accent */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#161022] to-[#120a1d] opacity-90 pointer-events-none" />
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-500/10 pb-6 mb-6">
            <div>
              <h3 className="text-lg font-serif-book font-bold text-amber-500 flex items-center gap-2">
                <Mail className="w-5 h-5 text-amber-500 animate-pulse" />
                <span>📬 Laci Surat Kenangan & Pesan Nostalgia</span>
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                Koleksi surat dan catatan paling tulus yang bisa dibaca dan ditulis sebagai diary kenangan kita.
              </p>
            </div>
            
            <button
              onClick={() => setIsWritingLetter(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs rounded-full shadow-lg flex items-center gap-2 self-start active:scale-95 transition-all cursor-pointer"
            >
              <Feather className="w-3.5 h-3.5" />
              <span>Tulis Surat Baru</span>
            </button>
          </div>
          
          {/* List of Envelopes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {customLetters.length > 0 ? (
              customLetters.map((letter) => (
                <div 
                  key={letter.id} 
                  onClick={() => setActiveLetter(letter)}
                  className="group cursor-pointer p-5 rounded-2xl bg-[#231b33]/80 border border-slate-800 hover:border-amber-500/30 hover:bg-[#2c2240] transition-all duration-300 relative overflow-hidden shadow-md hover:-translate-y-1 block"
                >
                  {/* Stamp motif decoration overlay on top-right */}
                  <div className="absolute top-2 right-3 opacity-15 text-2xl group-hover:opacity-30 transition-opacity select-none pointer-events-none">
                    🇮🇩
                  </div>

                  {/* Envelope Seal Wax Simulation icon */}
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-bold text-amber-500 font-mono tracking-wider uppercase bg-amber-500/10 px-2.5 py-0.5 rounded-full">
                      📬 SV-LETTER
                    </span>
                    
                    {/* Delete button (only for added letters) */}
                    {letter.id.startsWith('letter-') && (
                      <button
                        onClick={(e) => handleDeleteLetter(letter.id, e)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Buang Surat Ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <h4 className="font-serif-book text-sm font-bold text-slate-100 group-hover:text-amber-300 transition-colors truncate mb-1">
                    {letter.title}
                  </h4>
                  
                  <p className="text-slate-400 text-xs leading-relaxed line-clamp-3 italic mb-3 font-medium">
                    "{letter.content}"
                  </p>

                  <div className="flex justify-between items-center border-t border-slate-800/60 pt-2 text-[10px]">
                    <span className="font-semibold text-rose-400">
                      ✍️ {letter.sender}
                    </span>
                    <span className="font-mono text-slate-500">
                      {letter.date}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 bg-[#231b33]/40 border border-dashed border-slate-800 rounded-2xl">
                <span className="text-3xl block mb-2">📬</span>
                <p className="text-xs text-slate-400 italic">Belum ada surat tersimpan di laci. Klik "Tulis Surat Baru" untuk menambahkannya!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* READING EMBEDDED LETTER DRAWER POPUP MODEL */}
      <AnimatePresence>
        {activeLetter && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="max-w-2xl w-full bg-[#fefcf6] rounded-3xl p-6 md:p-8 text-slate-800 shadow-2xl relative overflow-hidden border border-amber-150 relative max-h-[85vh] overflow-y-auto"
            >
              {/* Retro Postmark and Ink Stain Background Stamps */}
              <div className="absolute top-8 right-8 w-16 h-16 border-4 border-slate-400/20 rounded-full flex items-center justify-center rotate-[15deg] select-none pointer-events-none">
                <span className="font-mono text-[8px] font-black leading-none text-slate-400/20 text-center uppercase">
                  PONDOK<br />SIDOARJO<br />2026
                </span>
              </div>
              
              {/* Envelope details */}
              <div className="flex justify-between items-start border-b border-dashed border-slate-350/40 pb-4 mb-5">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-1">PENGIRIM KEPADAMU</span>
                  <p className="font-serif-book font-bold text-indigo-950 flex items-center gap-1">
                    <Feather className="w-3.5 h-3.5 text-amber-600" />
                    <span>{activeLetter.sender}</span>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-0.5">TANGGAL TERTERA</span>
                  <span className="font-mono font-bold text-xs text-slate-650">
                    📅 {activeLetter.date}
                  </span>
                </div>
              </div>

              {/* Letter Title */}
              <h3 className="font-serif-book text-xl md:text-2xl font-black text-[#d97706] mb-4">
                {activeLetter.title}
              </h3>

              {/* Letter Content Styled with Caveat Handwriting / Journal style */}
              <div className="font-caveat text-xl leading-relaxed text-slate-700 italic space-y-4 px-1 text-justify py-2 bg-gradient-to-b from-transparent via-slate-100/10 to-transparent rounded-xl">
                <p className="whitespace-pre-wrap">
                  {activeLetter.content}
                </p>
              </div>

              {/* Sender Signature Emblem */}
              <div className="mt-8 pt-4 border-t border-dashed border-slate-200 flex justify-between items-center">
                <span className="px-3 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200/50 text-[10px] font-mono font-bold">
                  {activeLetter.mood}
                </span>

                <div className="text-right italic">
                  <p className="font-journal text-lg text-slate-500 font-medium">Salam manis selalu,</p>
                  <p className="font-serif-book font-bold text-slate-800 mr-1 mt-0.5">{activeLetter.sender}</p>
                </div>
              </div>

              {/* Close Button on overlay top-right */}
              <button
                onClick={() => setActiveLetter(null)}
                className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-750 transition-colors cursor-pointer"
                title="Tutup Surat"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* WRITING NEW LETTER PANEL OVERLAY POPUP */}
      <AnimatePresence>
        {isWritingLetter && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="max-w-xl w-full bg-[#1e152d] border border-amber-500/20 rounded-3xl p-6 text-slate-100 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-800">
                <h3 className="font-serif-book text-base font-bold text-amber-500 flex items-center gap-1.5">
                  <Feather className="w-4 h-4" />
                  <span>Tulis Lembar Surat Kenangan</span>
                </h3>
                <button
                  onClick={() => setIsWritingLetter(false)}
                  className="p-1.5 rounded-full bg-slate-800/80 hover:bg-slate-800 text-slate-400 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateLetter} className="space-y-4">
                {/* Form: Sender Selection & Mood */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">Pengirim</label>
                    <select
                      value={newLetterSender}
                      onChange={(e) => setNewLetterSender(e.target.value)}
                      className="w-full bg-[#271b3a] border border-slate-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                    >
                      <option value="Melfiano">Melfiano (Aku)</option>
                      <option value="Sv Agista">Sv Agista (Dia)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">Mood Surat</label>
                    <select
                      value={newLetterMood}
                      onChange={(e) => setNewLetterMood(e.target.value)}
                      className="w-full bg-[#271b3a] border border-slate-800 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                    >
                      <option value="💌 Rindu Mendalam">💌 Rindu Sidoarjo</option>
                      <option value="🌸 Janji Manis">🌸 Janji Manis</option>
                      <option value="⚡ Rahasia Kecil">⚡ Rahasia Kecil</option>
                      <option value="🩹 Khawatir tapi Hangat">🩹 Cemas Khawatir</option>
                      <option value="💖 Penuh Nostalgia">💖 Penuh Nostalgia</option>
                    </select>
                  </div>
                </div>

                {/* Form: Title */}
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">Judul Catatan</label>
                  <input
                    type="text"
                    value={newLetterTitle}
                    onChange={(e) => setNewLetterTitle(e.target.value)}
                    placeholder="Contoh: Titipan Doa Sehabis Shalat"
                    required
                    className="w-full bg-[#271b3a] border border-slate-800 rounded-xl px-4 py-2 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                {/* Form: Content */}
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">Isi Surat / Curahan Kenangan</label>
                  <textarea
                    value={newLetterContent}
                    onChange={(e) => setNewLetterContent(e.target.value)}
                    placeholder="Tuliskan isi perasaan, janji, memori tulus, atau pesan hangat yang ingin selalu disimpan..."
                    required
                    rows={6}
                    className="w-full bg-[#271b3a] border border-slate-800 rounded-xl p-4 text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none leading-relaxed text-slate-200"
                  />
                </div>

                {/* Submit button bar */}
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-full shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Masukkan ke Laci</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer copyright */}
      <footer className="w-full text-center text-[10px] text-slate-650 uppercase font-bold tracking-widest pt-4 relative z-30">
        © {new Date().getFullYear()} Buku Kecil Tentang Kita • Melfiano & Sv Agista
      </footer>
    </div>
  );

  // Dynamic Page Switcher based on the active index
  function renderPageIndex(index: number, groupedChapters: ChapterData[], allMessages: ChatMessage[]) {
    const page = bookPages[index];
    if (!page) return null;

    if (page.type === 'cover') {
      return null;
    }

    if (page.type === 'opening') {
      return (
        <div className="space-y-6 text-slate-800 p-2 flex flex-col justify-between h-full">
          <div>
            <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-4 pb-2 border-b border-dashed border-slate-350/60 select-none">
              <span>Surat Pembuka</span>
              <span>-</span>
            </div>
            
            <h2 className="font-serif-book text-2xl font-black text-indigo-950 mb-4 italic">
              Sebelum Kamu Balik Pondok...
            </h2>

            <div className="space-y-4 text-slate-700 leading-relaxed text-justify font-serif-book text-base animate-fade-in">
              <p>
                Sebelum kamu balik pondok, aku cuma mau bikin sesuatu yang sederhana. Bukan buat bikin kamu berat, bukan buat maksa kamu merasa apa pun. Cuma sebuah buku kecil dari potongan chat kita.
              </p>
              <p>
                Ternyata dari obrolan yang dulu cuma bercanda, rahasia, dan saling kepo, ada banyak hal kecil yang masih bisa bikin senyum kalau dibaca lagi.
              </p>
            </div>
          </div>

          <div className="pt-8 text-right select-none">
            <p className="font-journal text-3xl text-rose-600 rotate-[-2deg] mr-2">
              — dari seseorang yang kebanyakan nyimpen rahasia
            </p>
          </div>
        </div>
      );
    }

    if (page.type === 'toc') {
      return (
        <TableOfContents 
          bookPages={bookPages} 
          onSelectPage={jumpToPage} 
          currentPage={currentPageIndex}
        />
      );
    }

    if (page.type === 'chapter_front') {
      return (
        <ChapterFrontPage 
          chapter={page.chapter} 
        />
      );
    }

    if (page.type === 'chapter_chat') {
      return (
        <ChapterChatPage 
          chapter={page.chapter}
          messages={page.messages}
          privacyActive={privacyMode}
          selfName={selfName}
          partnerName={partnerName}
        />
      );
    }

    if (page.type === 'stats') {
      return (
        <div className="space-y-6 text-slate-800 p-1">
          <FunStats stats={stats} />
          
          <div className="border-t border-dashed border-slate-200 pt-6">
            <SearchWords messages={allMessages} />
          </div>

          <div className="pt-4 flex justify-center">
            <SecretButton />
          </div>
        </div>
      );
    }

    if (page.type === 'epilogue') {
      return (
        <div className="space-y-6 text-slate-800 p-2 flex flex-col justify-between h-full">
          <div>
            <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-[#d97706] mb-4 pb-2 border-b border-dashed border-slate-350/65 select-none">
              <span>Halaman Terakhir</span>
              <span>Cerita belum selesai</span>
            </div>

            <h2 className="font-serif-book text-2xl font-black text-rose-700 mb-4">
              Halaman Terakhir Sebelum Kamu Balik Pondok
            </h2>

            <div className="space-y-4 text-slate-700 leading-relaxed text-justify font-sans text-xs sm:text-sm font-medium">
              <p>
                Besok kamu balik pondok. <br />
                Mungkin setelah ini chat nggak akan seramai kemarin. <br />
                Mungkin harus nunggu lama. <br />
                Mungkin sampai satu tahun lagi baru bisa benar-benar ngobrol seperti ini lagi.
              </p>
              
              <p className="font-serif-book text-base italic text-indigo-950 my-4 font-semibold">
                Tapi nggak apa-apa.
              </p>

              <p>
                Aku cuma mau kamu tahu, semua chat kecil, candaan, rahasia, dan cerita yang pernah lewat di sini, pernah jadi hal yang berarti buat aku.
              </p>
              
              <p>
                Aku nggak mau maksa kamu merasa hal yang sama. Aku juga tahu ada banyak hal yang nggak sederhana di antara kita. Tentang waktu, jarak, pondok, dan perbedaan. Tapi aku tetap ingin menjaga semuanya dengan cara yang baik.
              </p>
            </div>

            {/* Wishes/Notes Sticky block */}
            <div className="mt-6 p-4 rounded-xl bg-indigo-50/50 border border-indigo-200/50 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 mb-2">Yang ingin aku titip sebelum kamu balik pondok:</h4>
              <ul className="text-xs text-slate-700 space-y-1.5 font-medium list-disc list-inside">
                <li>Jaga diri baik-baik di pondok ya, Gista.</li>
                <li>Jangan lupa makan teratur (ingat lambung!).</li>
                <li>Jangan terlalu sering begadang.</li>
                <li>Kalau merasa capek, istirahat dulu ya.</li>
                <li>Kalau suatu saat inget chat ini, semoga kamu senyum, bukan merasa berat.</li>
              </ul>
            </div>
          </div>

          <div className="pt-6">
            <button
              onClick={() => setIsBookClosed(true)}
              className="w-full py-3 bg-gradient-to-r from-[#181227] to-[#2e1d4b] hover:opacity-95 text-white font-bold rounded-xl text-sm transition-all duration-300 transform active:scale-97 shadow-sm text-center tracking-widest uppercase cursor-pointer"
              id="btn-close-book"
            >
              🚪 Tutup Buku
            </button>
          </div>
        </div>
      );
    }

    if (page.type === 'blank') {
      return (
        <div className="w-full h-full flex items-center justify-center text-slate-400 italic text-sm select-none">
          Halaman Kosong untuk Mencatat Lebih Banyak Cerita... 🌱
        </div>
      );
    }

    return null;
  }
}
