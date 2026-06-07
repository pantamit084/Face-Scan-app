'use client';

import React, { useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useFaceApi } from '@/hooks/useFaceApi';
import { UserPlus, Camera, Loader2, CheckCircle } from 'lucide-react';

export default function FaceRegister() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { isLoaded, faceapi } = useFaceApi();
  
  const [name, setName] = useState('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [registerCount, setRegisterCount] = useState(0);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOpen(true);
      }
    } catch (err) {
      console.error(err);
      alert('ไม่สามารถเปิดกล้องได้');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraOpen(false);
    }
  };

  const handleRegister = async () => {
    if (!name.trim()) return alert('กรุณาใส่ชื่อ');
    if (!videoRef.current || !faceapi || isProcessing) return;

    setIsProcessing(true);
    try {
      const detection = await faceapi.detectSingleFace(videoRef.current)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        // Convert descriptor to array for JSON storage
        const descriptorArray = Array.from(detection.descriptor);
        
        const { error } = await supabase.from('users').insert({
          name: name.trim(),
          face_descriptor: descriptorArray
        });

        if (error) throw error;

        setRegisterCount(prev => prev + 1);
        alert(`✅ ลงทะเบียนใบหน้าสำหรับ ${name} สำเร็จ!`);
      } else {
        alert('ไม่พบใบหน้า! กรุณามองกล้องให้ชัดเจน');
      }
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการลงทะเบียน');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md p-6 bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <UserPlus className="text-green-400" /> ลงทะเบียนใบหน้า
      </h2>

      <div className="w-full space-y-4 mb-6">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">ชื่อผู้ลงทะเบียน</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ใส่ชื่อจริง-นามสกุล"
            className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
        </div>
      </div>

      <div className="relative w-full aspect-square bg-black rounded-2xl overflow-hidden mb-6 border-2 border-white/5">
        <video ref={videoRef} autoPlay muted className="w-full h-full object-cover" style={{ transform: 'scaleX(-1)' }} />
        
        {!isCameraOpen && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
            <button onClick={startCamera} className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg flex items-center gap-2">
              <Camera size={20} /> เปิดกล้อง
            </button>
          </div>
        )}
      </div>

      <div className="w-full space-y-3">
        <button 
          onClick={handleRegister}
          disabled={!isCameraOpen || !isLoaded || isProcessing}
          className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2"
        >
          {isProcessing ? <Loader2 className="animate-spin" /> : <Camera size={20} />} บันทึกใบหน้า
        </button>
        
        {isCameraOpen && (
          <button onClick={stopCamera} className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-xl font-semibold transition-all">
            ปิดกล้อง
          </button>
        )}
      </div>

      {registerCount > 0 && (
        <div className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl w-full flex items-center gap-3">
          <div className="bg-green-500/20 p-2 rounded-lg text-green-400">
            <CheckCircle size={20} />
          </div>
          <div className="text-sm">
            <p className="text-green-400 font-bold">สำเร็จแล้ว {registerCount} รายการ</p>
            <p className="text-slate-400 text-xs">ข้อมูลถูกบันทึกลงในฐานข้อมูลแล้ว</p>
          </div>
        </div>
      )}
    </div>
  );
}
