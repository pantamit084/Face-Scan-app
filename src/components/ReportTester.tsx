'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2, TestTube } from 'lucide-react';

export default function ReportTester() {
  const [loading, setLoading] = useState<string | null>(null);
  const [result, setResult] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const triggerReport = async (period: 'morning' | 'afternoon' | 'test') => {
    setLoading(period);
    setResult(null);
    
    try {
      // Note: In production, this might need the CRON_SECRET header if configured
      const response = await fetch(`/api/cron/line-summary?period=${period}`);
      const data = await response.json();

      if (response.ok) {
        if (data.success) {
          setResult({ 
            type: 'success', 
            message: `ส่งรายงาน${period === 'test' ? 'ทดสอบ' : period === 'morning' ? 'รอบเช้า' : 'รอบบ่าย'}สำเร็จ! พบข้อมูล ${data.count} รายการ` 
          });
        } else {
          setResult({ 
            type: 'info', 
            message: data.message || 'ไม่พบข้อมูลการสแกนในช่วงเวลาที่กำหนด' 
          });
        }
      } else {
        setResult({ 
          type: 'error', 
          message: data.error || 'เกิดข้อผิดพลาดในการส่งรายงาน' 
        });
      }
    } catch (err) {
      setResult({ 
        type: 'error', 
        message: 'ไม่สามารถเชื่อมต่อกับ API ได้' 
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-[32px] p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/30">
          <TestTube className="text-indigo-400" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">ทดสอบการส่งรายงาน</h2>
          <p className="text-slate-400 text-sm font-medium">กดปุ่มเพื่อทดสอบส่ง Flex Message เข้ากลุ่ม LINE ทันที</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <button
          onClick={() => triggerReport('morning')}
          disabled={!!loading}
          className="flex flex-col items-center gap-3 p-6 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group disabled:opacity-50"
        >
          <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform">
            {loading === 'morning' ? <Loader2 className="animate-spin" /> : <Send size={20} />}
          </div>
          <span className="font-bold text-white text-sm">ทดสอบรอบเช้า</span>
          <span className="text-[10px] text-slate-500 uppercase tracking-widest">(07:00 - 10:00)</span>
        </button>

        <button
          onClick={() => triggerReport('afternoon')}
          disabled={!!loading}
          className="flex flex-col items-center gap-3 p-6 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all group disabled:opacity-50"
        >
          <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
            {loading === 'afternoon' ? <Loader2 className="animate-spin" /> : <Send size={20} />}
          </div>
          <span className="font-bold text-white text-sm">ทดสอบรอบบ่าย</span>
          <span className="text-[10px] text-slate-500 uppercase tracking-widest">(12:45 - 14:30)</span>
        </button>

        <button
          onClick={() => triggerReport('test')}
          disabled={!!loading}
          className="flex flex-col items-center gap-3 p-6 bg-green-500/10 hover:bg-green-500/20 rounded-2xl border border-green-500/20 transition-all group disabled:opacity-50"
        >
          <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform">
            {loading === 'test' ? <Loader2 className="animate-spin" /> : <Send size={20} />}
          </div>
          <span className="font-bold text-green-400 text-sm">ทดสอบทั้งหมดของวันนี้</span>
          <span className="text-[10px] text-green-600/50 uppercase tracking-widest">(Ignore Time)</span>
        </button>
      </div>

      {result && (
        <div className={`flex items-start gap-4 p-4 rounded-2xl border animate-in slide-in-from-bottom-2 duration-300 ${
          result.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
          result.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' :
          'bg-blue-500/10 border-blue-500/20 text-blue-400'
        }`}>
          {result.type === 'success' ? <CheckCircle2 size={20} className="shrink-0 mt-0.5" /> : <AlertCircle size={20} className="shrink-0 mt-0.5" />}
          <p className="text-sm font-medium">{result.message}</p>
        </div>
      )}
    </div>
  );
}
