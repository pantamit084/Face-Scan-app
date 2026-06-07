'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Settings, MapPin, Save, Loader2 } from 'lucide-react';
import { Config } from '@/types';

export default function ConfigPanel() {
  const [config, setConfig] = useState<Config>({
    id: 1,
    target_lat: 0,
    target_lng: 0,
    allowed_radius: 0.1,
    strictness: 0.3
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchConfig = async () => {
      const { data } = await supabase.from('config').select('*').single();
      if (data) setConfig(data);
    };
    fetchConfig();
  }, []);

  const getCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setConfig(prev => ({
        ...prev,
        target_lat: pos.coords.latitude,
        target_lng: pos.coords.longitude
      }));
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase.from('config').upsert(config);
      if (error) throw error;
      alert('✅ บันทึกการตั้งค่าสำเร็จ');
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md p-8 bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl">
      <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
        <Settings className="text-slate-400" /> ตั้งค่าพิกัดเช็คอิน
      </h2>

      <div className="w-full space-y-6">
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">พิกัดละติจูด (Latitude)</label>
          <input 
            type="number" 
            value={config.target_lat}
            onChange={(e) => setConfig(prev => ({ ...prev, target_lat: parseFloat(e.target.value) }))}
            className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">พิกัดลองจิจูด (Longitude)</label>
          <input 
            type="number" 
            value={config.target_lng}
            onChange={(e) => setConfig(prev => ({ ...prev, target_lng: parseFloat(e.target.value) }))}
            className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">ระยะทางที่อนุญาต (กิโลเมตร)</label>
          <input 
            type="number" 
            step="0.01"
            value={config.allowed_radius}
            onChange={(e) => setConfig(prev => ({ ...prev, allowed_radius: parseFloat(e.target.value) }))}
            className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
          <p className="text-[10px] text-slate-500 italic">* แนะนำ 0.1 - 0.5 KM เพื่อความแม่นยำ</p>
        </div>

        <div className="pt-4 space-y-3">
          <button 
            onClick={getCurrentLocation}
            className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
          >
            <MapPin size={18} /> ใช้พิกัดปัจจุบันของคุณ
          </button>
          
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2"
          >
            {isSaving ? <Loader2 className="animate-spin" /> : <Save size={20} />} บันทึกการตั้งค่า
          </button>
        </div>
      </div>
    </div>
  );
}
