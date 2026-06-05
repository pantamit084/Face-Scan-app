'use client';

import React, { useState } from 'react';
import FaceScanner from '@/components/FaceScanner';
import { Camera, Shield } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const [startScan, setStartScan] = useState(false);

  if (startScan) {
    return (
      <main className="min-h-screen bg-black text-white animate-in fade-in duration-500">
        <FaceScanner onBack={() => setStartScan(false)} />
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#0f0c29] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-900 to-black text-white overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 w-full max-w-sm flex flex-col items-center text-center animate-in zoom-in-95 duration-700">
        <div className="mb-10 p-8 bg-blue-500/20 rounded-full border border-blue-500/30 shadow-[0_0_60px_rgba(59,130,246,0.3)]">
          <Camera size={80} className="text-blue-400 animate-pulse" />
        </div>
        
        <h1 className="text-4xl font-black mb-3 bg-gradient-to-r from-white to-blue-400 bg-clip-text text-transparent tracking-tight">
          สแกนใบหน้า
        </h1>
        <p className="text-slate-400 mb-14 text-lg font-light tracking-wide uppercase">
          เช็คชื่อเข้าร่วมประชุม
        </p>
        
        <button 
          onClick={() => setStartScan(true)}
          className="w-full py-5 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white rounded-[32px] font-black text-2xl shadow-[0_20px_50px_rgba(59,130,246,0.4)] transition-all flex items-center justify-center gap-4 group"
        >
          เริ่มการสแกน <Camera className="group-hover:rotate-12 transition-transform" />
        </button>

        <p className="mt-12 text-slate-600 text-[10px] tracking-[0.2em] uppercase font-bold">
          © 2026 FaceScan Modern Solution
        </p>
      </div>
      
      {/* Hidden Admin Entry Point */}
      <Link href="/admin/login" className="fixed bottom-6 right-6 p-4 opacity-5 hover:opacity-100 transition-all hover:bg-white/5 rounded-full">
        <Shield size={24} className="text-slate-500" />
      </Link>
    </main>
  );
}
