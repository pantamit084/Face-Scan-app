'use client';

import React, { useState } from 'react';
import FaceScanner from '@/components/FaceScanner';
import FaceRegister from '@/components/FaceRegister';
import ConfigPanel from '@/components/ConfigPanel';
import { Camera, UserPlus, Settings, LayoutGrid } from 'lucide-react';

type View = 'menu' | 'scan' | 'register' | 'config';

export default function Home() {
  const [currentView, setCurrentView] = useState<View>('menu');

  const renderView = () => {
    switch (currentView) {
      case 'scan':
        return <FaceScanner />;
      case 'register':
        return <FaceRegister />;
      case 'config':
        return <ConfigPanel />;
      default:
        return (
          <div className="flex flex-col items-center text-center animate-in fade-in zoom-in duration-500">
            <div className="mb-8 p-6 bg-blue-500/20 rounded-full border border-blue-500/30 shadow-[0_0_50px_rgba(59,130,246,0.3)]">
              <Camera size={64} className="text-blue-400 animate-pulse" />
            </div>
            <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-white to-blue-400 bg-clip-text text-transparent">
              FaceScan INOUT
            </h1>
            <p className="text-slate-400 mb-12 font-light">ระบบลงเวลาเข้างานด้วยใบหน้า และพิกัด GPS</p>
            
            <div className="grid grid-cols-1 gap-4 w-full max-w-sm">
              <button 
                onClick={() => setCurrentView('scan')}
                className="group relative flex items-center gap-4 p-5 bg-white/5 hover:bg-blue-600 transition-all rounded-2xl border border-white/10 hover:border-blue-400 overflow-hidden shadow-xl"
              >
                <div className="p-3 bg-blue-500/20 rounded-xl group-hover:bg-white/20 transition-all text-blue-400 group-hover:text-white">
                  <Camera size={24} />
                </div>
                <div className="text-left">
                  <p className="font-bold text-lg group-hover:text-white">สแกนใบหน้า</p>
                  <p className="text-xs text-slate-500 group-hover:text-blue-100">ลงเวลาเข้า-ออกงาน</p>
                </div>
                <div className="absolute right-[-20px] bottom-[-20px] opacity-10 group-hover:opacity-20 transition-all">
                  <Camera size={80} />
                </div>
              </button>

              <button 
                onClick={() => setCurrentView('register')}
                className="group relative flex items-center gap-4 p-5 bg-white/5 hover:bg-green-600 transition-all rounded-2xl border border-white/10 hover:border-green-400 overflow-hidden shadow-xl"
              >
                <div className="p-3 bg-green-500/20 rounded-xl group-hover:bg-white/20 transition-all text-green-400 group-hover:text-white">
                  <UserPlus size={24} />
                </div>
                <div className="text-left">
                  <p className="font-bold text-lg group-hover:text-white">ลงทะเบียน</p>
                  <p className="text-xs text-slate-500 group-hover:text-green-100">เพิ่มข้อมูลใบหน้าใหม่</p>
                </div>
                <div className="absolute right-[-20px] bottom-[-20px] opacity-10 group-hover:opacity-20 transition-all">
                  <UserPlus size={80} />
                </div>
              </button>

              <button 
                onClick={() => setCurrentView('config')}
                className="group relative flex items-center gap-4 p-5 bg-white/5 hover:bg-slate-700 transition-all rounded-2xl border border-white/10 hover:border-slate-400 overflow-hidden shadow-xl"
              >
                <div className="p-3 bg-slate-500/20 rounded-xl group-hover:bg-white/20 transition-all text-slate-400 group-hover:text-white">
                  <Settings size={24} />
                </div>
                <div className="text-left">
                  <p className="font-bold text-lg group-hover:text-white">ตั้งค่าระบบ</p>
                  <p className="text-xs text-slate-500 group-hover:text-slate-200">จัดการพิกัดและระยะทาง</p>
                </div>
                <div className="absolute right-[-20px] bottom-[-20px] opacity-10 group-hover:opacity-20 transition-all">
                  <Settings size={80} />
                </div>
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <main className="min-h-screen bg-[#0f0c29] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-900 to-black text-white selection:bg-blue-500/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      <nav className="relative z-10 flex items-center justify-between p-6 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('menu')}>
          <div className="bg-blue-600 p-1.5 rounded-lg shadow-lg shadow-blue-600/20">
            <Camera size={20} />
          </div>
          <span className="font-bold tracking-tight text-lg">FS-INOUT</span>
        </div>
        
        {currentView !== 'menu' && (
          <button 
            onClick={() => setCurrentView('menu')}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all text-sm font-medium"
          >
            <LayoutGrid size={16} /> กลับหน้าหลัก
          </button>
        )}
      </nav>

      <div className="relative z-10 container mx-auto px-6 py-8 flex flex-col items-center justify-center min-h-[calc(100vh-160px)]">
        {renderView()}
      </div>

      <footer className="relative z-10 p-6 text-center text-slate-600 text-xs tracking-widest uppercase">
        © 2026 FaceScan Modern Solution • NextJS + Supabase
      </footer>
    </main>
  );
}
