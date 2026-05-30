import React from 'react';

interface TableOfContentsProps {
  bookPages: any[];
  onSelectPage: (pageIndex: number) => void;
  currentPage: number;
}

export default function TableOfContents({ bookPages, onSelectPage, currentPage }: TableOfContentsProps) {
  // Compute TOC items dynamically based on the flat bookPages array
  const tocItems = React.useMemo(() => {
    const items: any[] = [];
    
    bookPages.forEach((page, index) => {
      if (page.type === 'chapter_front') {
        items.push({
          num: items.length + 1,
          label: page.chapter.title,
          page: index,
          desc: page.chapter.subTitle
        });
      }
    });
    
    // Find Stats starting page index
    const statsPageIdx = bookPages.findIndex(p => p.type === 'stats');
    if (statsPageIdx !== -1) {
      items.push({
        num: items.length + 1,
        label: "Halaman Bonus — Statistik Receh",
        page: statsPageIdx,
        desc: "Kelucuan chat dalam barisan angka"
      });
    }

    // Find Epilogue starting page index
    const epiloguePageIdx = bookPages.findIndex(p => p.type === 'epilogue');
    if (epiloguePageIdx !== -1) {
      items.push({
        num: items.length + 1,
        label: "Halaman Terakhir — Cerita Belum Selesai",
        page: epiloguePageIdx,
        desc: "Harapan manis di lembar berikutnya"
      });
    }

    return items;
  }, [bookPages]);

  return (
    <div className="space-y-4 text-slate-800 p-1 md:p-3 h-full flex flex-col justify-between">
      <div className="text-center">
        <h2 className="font-serif-book text-2xl font-bold text-[#d97706] uppercase tracking-widest relative inline-block">
          Daftar Isi
          <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-amber-500 transform scale-x-75 transition-transform origin-center"></span>
        </h2>
        <p className="text-[10px] text-slate-500 italic mt-1.5 uppercase tracking-widest">
          Buku Kecil Alur Kenangan Kita
        </p>
      </div>

      {/* Dynamic 2-column grid of chapters / index items */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 max-h-[400px] overflow-y-auto pr-1">
        {tocItems.map((item) => (
          <button
            key={item.num}
            onClick={() => onSelectPage(item.page)}
            className="w-full text-left group flex flex-col focus:outline-none transition-all duration-200 p-2 hover:bg-amber-50/50 rounded-xl border border-transparent hover:border-amber-200/40 cursor-pointer"
          >
            <div className="flex items-baseline justify-between w-full">
              <span className="font-serif-book text-xs font-bold text-slate-800 group-hover:text-amber-700 transition-colors line-clamp-1">
                {item.label}
              </span>
              
              {/* Connector dots line */}
              <span className="flex-1 border-b border-dashed border-slate-300 mx-1.5 group-hover:border-amber-300 transition-colors"></span>
              
              <span className="font-mono text-[10px] font-bold text-slate-500 group-hover:text-amber-800 transition-colors shrink-0">
                Hal {item.page}
              </span>
            </div>
            <p className="text-[9px] text-slate-500 italic mt-0.5 pl-0 group-hover:pl-0.5 transition-all line-clamp-1">
              {item.desc || "Lembaran Cerita Indah"}
            </p>
          </button>
        ))}
      </div>

      {/* Retro sticker decoration */}
      <div className="pt-2 flex justify-center opacity-70 pointer-events-none select-none">
        <div className="font-journal text-xl text-rose-500/80 rotate-[-3deg] border border-dashed border-rose-300/60 px-3 py-1 bg-rose-50/50 rounded-lg">
          Jangan dirobek ya! 🌹
        </div>
      </div>
    </div>
  );
}
