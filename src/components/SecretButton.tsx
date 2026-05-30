import React, { useState } from 'react';
import { ShieldAlert, HelpCircle, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SecretButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const handleClick = () => {
    setAttempts((prev) => prev + 1);
    setIsOpen(true);
  };

  const getSecretMessage = () => {
    switch (attempts) {
      case 1:
        return "Nice try! Tetap rahasia dong. 😜";
      case 2:
        return "Eitss, dibilang rahasia ya tetep rahasia! 🙈";
      case 3:
        return "Kamu kepo banget ya? Masih rahasia! 🔍";
      case 4:
        return "Hahaha, gak kapok-kapok ya? Tetap rahasia. 🤫";
      default:
        return "Udah ah, pegel rahasianya digedor-gedor terus. Bersabar ya! 🕊️";
    }
  };

  return (
    <div className="relative inline-block my-4 p-4 border border-rose-200/30 rounded-xl bg-rose-50/50 backdrop-blur-sm shadow-sm text-center">
      {/* Red Stamp of Secrecy */}
      <div className="relative mb-3 flex justify-center">
        <span className="inline-block transform -rotate-12 border-2 border-red-500 text-red-500 font-extrabold text-sm tracking-widest px-3 py-1 rounded uppercase bg-white/90 shadow-sm animate-pulse">
          🔒 DIRAHASIAKAN
        </span>
      </div>

      <p className="text-slate-600 text-xs mb-3 max-w-[200px] mx-auto leading-normal">
        Tombol ini menyimpan kunci jawaban dari seluruh inisial dan sandi rahasia di chat.
      </p>

      {/* Interactive Trigger Button */}
      <button
        onClick={handleClick}
        className="px-4 py-2 bg-[#fee2e2] border border-dashed border-[#ef4444] text-[#b91c1c] text-xs font-extrabold tracking-widest uppercase rounded-lg transition-all duration-200 transform active:scale-95 flex items-center gap-1.5 mx-auto cursor-pointer"
      >
        <Lock className="w-3.5 h-3.5" />
        <span>Buka Rahasia</span>
      </button>

      {/* Dialog overlay and card */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 shadow-2xl max-w-sm w-full text-center relative overflow-hidden"
              style={{ backgroundImage: "radial-gradient(#fbf9f0 20%, transparent 20%)", backgroundColor: "#fefdfa", backgroundSize: "16px 16px" }}
            >
              {/* Sticker Design */}
              <div className="absolute top-2 right-2 transform rotate-12 bg-yellow-300 text-yellow-900 text-[10px] font-bold px-2 py-0.5 rounded shadow">
                🔒 Kepo Mode!
              </div>

              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4 border border-red-200">
                <ShieldAlert className="w-6 h-6 text-red-500 animate-bounce" />
              </div>

              <h3 className="font-serif-book text-xl font-bold text-slate-800 mb-2">
                Hoo, Tidak Bisa!
              </h3>
              
              <p className="text-slate-600 text-base mb-5 leading-relaxed font-medium">
                {getSecretMessage()}
              </p>

              <button
                onClick={() => setIsOpen(false)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm"
              >
                Tutup & Bersabar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
