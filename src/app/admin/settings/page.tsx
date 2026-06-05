'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Settings, Save, MapPin, Target, ShieldCheck, Info } from 'lucide-react';
import { Config } from '@/types';

export default function SettingsPage() {
  const [config, setConfig] = useState<Config>({ 
    id: 1, 
    target_lat: 0, 
    target_lng: 0, 
    allowed_radius: 0.5, 
    strictness: 0.45 
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });

  useEffect(() => {
    const fetchConfig = async () => {
      const { data, error } = await supabase.from('config').select('*').eq('id', 1).single();
      if (data) {
        setConfig(data);
      }
      setLoading(false);
    };
    fetchConfig();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ text: '', type: '' });
    
    const { error } = await supabase.from('config').update({
      target_lat: config.target_lat,
      target_lng: config.target_lng,
      allowed_radius: config.allowed_radius,
      strictness: config.strictness
    }).eq('id', 1);

    setSaving(false);
    if (!error) {
      setMsg({ text: 'บันทึกการตั้งค่าเรียบร้อยแล้ว', type: 'success' });
      setTimeout(() => setMsg({ text: '', type: '' }), 3000);
    } else {
      setMsg({ text: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">กำลังโหลดการตั้งค่า...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-slate-800 rounded-2xl text-white shadow-lg">
          <Settings size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase italic">Settings</h2>
          <p className="text-slate-500 font-medium">จัดการพิกัด GPS และความเข้มงวดของระบบสแกน</p>
        </div>
      </div>

      {msg.text && (
        <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 ${
          msg.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-red-50 border-red-100 text-red-700'
        }`}>
          {msg.type === 'success' ? <ShieldCheck size={20} /> : <Info size={20} />}
          <span className="font-bold">{msg.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* GPS Geofencing Section */}
        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
              <MapPin size={20} />
            </div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">GPS Geofencing</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Target Latitude</label>
              <input 
                type="number" step="any" required
                value={config.target_lat}
                onChange={e => setConfig({...config, target_lat: parseFloat(e.target.value)})}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Target Longitude</label>
              <input 
                type="number" step="any" required
                value={config.target_lng}
                onChange={e => setConfig({...config, target_lng: parseFloat(e.target.value)})}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Allowed Radius (KM)</label>
              <div className="relative">
                <input 
                  type="number" step="0.01" min="0.01" required
                  value={config.allowed_radius}
                  onChange={e => setConfig({...config, allowed_radius: parseFloat(e.target.value)})}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-slate-800"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-black">KM</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Strictness Section */}
        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
              <Target size={20} />
            </div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">AI Scanning Strictness</h3>
          </div>

          <div className="flex-1 space-y-6">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex justify-between">
                Matching Threshold <span>{config.strictness.toFixed(2)}</span>
              </label>
              <input 
                type="range" min="0.1" max="0.8" step="0.01"
                value={config.strictness}
                onChange={e => setConfig({...config, strictness: parseFloat(e.target.value)})}
                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex justify-between mt-2 text-[10px] font-black text-slate-400 uppercase">
                <span>Strictest</span>
                <span>Balanced (0.45)</span>
                <span>Lenient</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-500 leading-relaxed">
              <p className="font-bold text-slate-700 mb-2">💡 ระดับความเข้มงวด:</p>
              <ul className="list-disc list-inside space-y-1">
                <li><span className="font-bold text-purple-600">ค่าน้อย (0.3 - 0.4):</span> ปลอดภัยสูงมาก แต่อาจสแกนติดยากถ้าแสงไม่พอ</li>
                <li><span className="font-bold text-slate-700">ค่าเริ่มต้น (0.45):</span> แนะนำสำหรับใช้งานทั่วไป</li>
                <li><span className="font-bold text-orange-600">ค่ามาก (0.5+):</span> สแกนติดง่ายมาก แต่อาจเกิดความผิดพลาดได้</li>
              </ul>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={saving}
            className="mt-8 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white py-4 rounded-2xl font-black text-lg shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-3 active:scale-95"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <><Save size={20} /> บันทึกการตั้งค่าทั้งหมด</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
