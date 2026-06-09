'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useFaceApi } from '@/hooks/useFaceApi';
import { Camera, CheckCircle, Loader2, UserCheck, Trash2, Clock, ShieldCheck, Play, ShieldAlert, ArrowLeft } from 'lucide-react';
import { User, Config } from '@/types';

interface ScanHistory {
  name: string;
  time: string;
  session: 'MORNING' | 'AFTERNOON' | 'CLOSED' | 'OVERTIME';
}

interface FaceScannerProps {
  onBack?: () => void;
}

export default function FaceScanner({ onBack }: FaceScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { isLoaded, faceapi } = useFaceApi();
  
  // States
  const [status, setStatus] = useState('เตรียมพร้อม...');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [knownUsers, setKnownUsers] = useState<User[]>([]);
  const [matchingUser, setMatchingUser] = useState<string | null>(null);
  const [scanFeed, setScanFeed] = useState<ScanHistory[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [adminOverride, setAdminOverride] = useState(false);
  const [currentSession, setCurrentSession] = useState<'MORNING' | 'AFTERNOON' | 'CLOSED' | 'OVERTIME'>('MORNING');
  const [config, setConfig] = useState<Config | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Haversine calculation for GPS Distance
  const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Load configuration and check GPS
  useEffect(() => {
    const initGPS = async () => {
      const { data } = await supabase.from('config').select('*').eq('id', 1).single();
      if (data) {
        setConfig(data);
        
        if (!navigator.geolocation) {
           setGpsError('เบราว์เซอร์ไม่รองรับ GPS');
           return;
        }
        
        setStatus('กำลังตรวจสอบพิกัด GPS...');
        
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            setUserLocation({ lat: latitude, lng: longitude });
            const dist = getDistanceFromLatLonInKm(latitude, longitude, data.target_lat, data.target_lng);
            
            if (dist > data.allowed_radius) {
              setGpsError(`คุณอยู่นอกพื้นที่ที่กำหนด (ห่าง ${dist.toFixed(2)} กม.)`);
            } else {
              setStatus('พิกัดถูกต้อง พร้อมสแกนใบหน้า');
            }
          },
          (error) => {
            setGpsError('ไม่สามารถดึงตำแหน่งพิกัดได้ กรุณาเปิด Location Services');
          },
          { enableHighAccuracy: true }
        );
      }
    };
    initGPS();
  }, []);

  // Load registered users and today's scans
  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase.from('users').select('*');
      if (data) {
        const formatted = data.map(u => ({
          ...u,
          face_descriptor: typeof u.face_descriptor === 'string' 
            ? JSON.parse(u.face_descriptor.replace('{', '[').replace('}', ']'))
            : u.face_descriptor
        }));
        setKnownUsers(formatted);
      }
    };

    const fetchTodayScans = async () => {
      const today = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Asia/Bangkok' }).format(new Date());
      const { data, error } = await supabase
        .from('attendance')
        .select('name, time, map_link')
        .eq('date', today)
        .order('created_at', { ascending: false })
        .limit(20);
      
      if (data && !error) {
        const formattedScans: ScanHistory[] = data.map(item => ({
          name: item.name,
          time: item.time,
          session: (item.map_link?.replace('Session: ', '') as any) || 'MORNING'
        }));
        setScanFeed(formattedScans);
      }
    };

    fetchUsers();
    fetchTodayScans();
  }, []);

  // Time-based Session Management
  useEffect(() => {
    const checkSession = () => {
      if (adminOverride) {
        setCurrentSession('OVERTIME');
        return;
      }
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const currentTime = hours * 60 + minutes;

      if (currentTime >= 7 * 60 && currentTime <= 10 * 60) { // 07:00 - 10:00
        setCurrentSession('MORNING');
      } else if (currentTime >= 12 * 60 + 45 && currentTime <= 14 * 60 + 30) { // 12:45 - 14:30
        setCurrentSession('AFTERNOON');
      } else {
        setCurrentSession('CLOSED');
      }
    };

    const timer = setInterval(checkSession, 10000);
    checkSession();
    return () => clearInterval(timer);
  }, [adminOverride]);

  const startCamera = async () => {
    if (gpsError) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOpen(true);
        setStatus('เริ่มการสแกนอัตโนมัติ...');
      }
    } catch (err) {
      console.error(err);
      setStatus('ไม่สามารถเปิดกล้องได้');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(t => t.stop());
      videoRef.current.srcObject = null;
      setIsCameraOpen(false);
    }
  };

  const logAttendance = useCallback(async (userName: string) => {
    if (isProcessing) return;
    
    // 1. Local UI Check (Fast)
    // Check if name already exists in the current session's feed
    const alreadyScannedLocally = scanFeed.some(s => s.name === userName && s.session === currentSession);
    if (alreadyScannedLocally) {
      setStatus(`คุณ ${userName} สแกน${currentSession === 'MORNING' ? 'รอบเช้า' : 'รอบบ่าย'}ไปแล้ว`);
      return;
    }

    setIsProcessing(true);
    setMatchingUser(userName);
    setStatus('กำลังตรวจสอบข้อมูลซ้ำ...');
    
    const now = new Date();
    const timeStr = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Bangkok' });
    const dateStr = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Asia/Bangkok' }).format(now);
    const sessionStr = `Session: ${currentSession}`;

    try {
      // 2. Database Double Check (Secure)
      const { data: existing, error: checkError } = await supabase
        .from('attendance')
        .select('id')
        .eq('name', userName)
        .eq('date', dateStr)
        .eq('map_link', sessionStr)
        .maybeSingle();

      if (existing) {
        setStatus(`พบข้อมูลการสแกนของ ${userName} ในระบบแล้ว`);
        setTimeout(() => {
          setMatchingUser(null);
          setIsProcessing(false);
          setStatus('เชิญคนถัดไปเข้าสแกน...');
        }, 2000);
        return;
      }

      // 3. Insert new record
      await supabase.from('attendance').insert({
        name: userName,
        time: timeStr,
        date: dateStr,
        latitude: userLocation?.lat || null,
        longitude: userLocation?.lng || null,
        map_link: sessionStr
      });

      // Update local feed
      setScanFeed(prev => [{ name: userName, time: timeStr, session: currentSession }, ...prev].slice(0, 100));
      setStatus('เช็คอินสำเร็จ!');
      
      // Auto-clear success modal after 3 seconds
      setTimeout(() => {
        setMatchingUser(null);
        setIsProcessing(false);
        setStatus('เชิญคนถัดไปเข้าสแกน...');
      }, 3000);

    } catch (err) {
      console.error(err);
      setStatus('เกิดข้อผิดพลาดในการบันทึก');
      setMatchingUser(null);
      setIsProcessing(false);
    }
  }, [currentSession, scanFeed, isProcessing, userLocation]);

  // Main Detection Loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isCameraOpen && isLoaded && faceapi && !isProcessing && currentSession !== 'CLOSED') {
      interval = setInterval(async () => {
        if (!videoRef.current || videoRef.current.paused) return;

        const detection = await faceapi.detectSingleFace(videoRef.current)
          .withFaceLandmarks().withFaceDescriptor();

        if (detection) {
          let best = { name: 'Unknown', distance: 1.0 };
          knownUsers.forEach(user => {
            const descriptor = new Float32Array(user.face_descriptor);
            const dist = faceapi.euclideanDistance(detection.descriptor, descriptor);
            if (dist < best.distance) best = { name: user.name, distance: dist };
          });

          // Use strictness from DB or default to 0.45
          const threshold = config?.strictness || 0.45;
          if (best.distance < threshold) {
            logAttendance(best.name);
          } else {
            setStatus('ไม่พบรายชื่อในระบบ');
          }
        } else {
          setStatus('กรุณายืนหน้ากล้อง...');
        }
      }, 700);
    }
    return () => clearInterval(interval);
  }, [isCameraOpen, isLoaded, isProcessing, knownUsers, faceapi, currentSession, logAttendance, config]);

  // GPS Error Overlay
  if (gpsError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-slate-950">
        <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mb-8 border border-red-500/40 animate-pulse">
          <ShieldAlert size={48} className="text-red-500" />
        </div>
        <h2 className="text-3xl font-black text-white mb-4 tracking-tight">ไม่สามารถดำเนินการสแกนได้</h2>
        <p className="text-red-400 text-lg mb-12 max-w-md mx-auto leading-relaxed">{gpsError}</p>
        {onBack && (
          <button 
            onClick={onBack} 
            className="flex items-center gap-2 px-10 py-4 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold transition-all border border-white/10"
          >
            <ArrowLeft size={20} /> กลับไปหน้าหลัก
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 xl:gap-8 w-full h-screen lg:h-screen animate-in fade-in duration-700 p-2 lg:p-6 overflow-hidden bg-black lg:bg-transparent">
      
      {/* LEFT: Scanner Section */}
      <div className="flex-[3] flex flex-col bg-slate-900/40 backdrop-blur-2xl rounded-[32px] lg:rounded-[48px] border border-white/10 overflow-hidden relative shadow-2xl h-[60vh] lg:h-full">
        <div className="p-6 lg:p-8 flex items-center justify-between bg-white/5 border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20">
              <Camera className="text-white" />
            </div>
            <div>
              <h2 className="text-xl lg:text-2xl font-black tracking-tight text-white uppercase italic">Auto Scanner</h2>
              <p className="text-[10px] text-slate-500 font-bold tracking-widest">{status}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={`px-4 py-2 rounded-full border text-[10px] font-black flex items-center gap-2 ${
              currentSession === 'CLOSED' ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-green-500/10 border-green-500/30 text-green-500'
            }`}>
              <Clock size={14} /> 
              <span className="hidden sm:inline">
                {currentSession === 'MORNING' ? 'รอบเช้า (07:00 - 10:00)' : 
                 currentSession === 'AFTERNOON' ? 'รอบบ่าย (12:45 - 14:30)' : 
                 currentSession === 'OVERTIME' ? 'ADMIN OVERRIDE' : 'ปิดรับสแกนอัตโนมัติ'}
              </span>
              <span className="sm:hidden">
                 {currentSession}
              </span>
            </div>
            
            <button 
              onClick={() => setAdminOverride(!adminOverride)}
              className={`p-2.5 rounded-xl border transition-all ${adminOverride ? 'bg-orange-500 text-white border-orange-400' : 'bg-white/5 text-slate-400 border-white/10'}`}
              title="Admin Override"
            >
              <ShieldCheck size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 relative bg-black overflow-hidden group">
          {/* Focused Video Preview */}
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
            className="absolute inset-0 w-full h-full object-cover opacity-90 transition-opacity duration-700 group-hover:opacity-100" 
            style={{ transform: 'scaleX(-1)' }} 
          />
          
          {/* Subtle Overlay Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)] pointer-events-none" />
          
          {/* Scanner Aiming Bracket */}
          {isCameraOpen && !matchingUser && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-64 lg:w-96 lg:h-96 border-2 border-white/20 rounded-[60px] relative animate-pulse">
                <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-blue-500 rounded-tl-3xl" />
                <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-blue-500 rounded-tr-3xl" />
                <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-blue-500 rounded-bl-3xl" />
                <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-blue-500 rounded-br-3xl" />
              </div>
            </div>
          )}
          
          {!isCameraOpen && (
            <div className="absolute inset-0 flex items-center justify-center flex-col gap-6 p-6 text-center z-10">
              <div className="w-24 h-24 bg-blue-600/20 rounded-full flex items-center justify-center border border-blue-500/30 animate-pulse">
                <Camera size={48} className="text-blue-400" />
              </div>
              <button 
                disabled={!!gpsError}
                onClick={startCamera} 
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white px-10 py-5 rounded-3xl font-black text-xl lg:text-2xl transition-all shadow-2xl flex items-center gap-3 active:scale-95"
              >
                <Play size={24} fill="white" /> เริ่มต้นระบบสแกน
              </button>
              {onBack && (
                <button onClick={onBack} className="text-slate-500 text-sm font-bold hover:text-white transition-colors">
                  ยกเลิกและกลับหน้าหลัก
                </button>
              )}
            </div>
          )}

          {currentSession === 'CLOSED' && !adminOverride && isCameraOpen && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-12 text-center z-10">
              <div>
                <Clock size={80} className="text-red-500 mx-auto mb-6" />
                <h3 className="text-3xl font-black text-white mb-2">อยู่นอกเวลาสแกนอัตโนมัติ</h3>
                <p className="text-slate-400 max-w-md mx-auto">ขณะนี้หมดเวลาเช็คอินแล้ว กรุณาติดต่อผู้ดูแลระบบ (Admin) เพื่อขอสแกนล่วงเวลา</p>
              </div>
            </div>
          )}

          {/* New Bottom Status Indicator Bar */}
          {isCameraOpen && (
            <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-10 bg-gradient-to-t from-black via-black/80 to-transparent z-20">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="flex-1 flex items-center gap-6">
                  <div className={`w-4 h-4 rounded-full animate-ping shrink-0 ${
                    status.includes('สำเร็จ') ? 'bg-green-500' : 
                    status.includes('ไม่พบ') || status.includes('ไปแล้ว') ? 'bg-red-500' : 'bg-blue-500'
                  }`} />
                  <div className="space-y-1">
                    <p className={`text-4xl lg:text-6xl font-black tracking-tighter uppercase italic leading-none ${
                      status.includes('สำเร็จ') ? 'text-green-500' : 
                      status.includes('ไม่พบ') || status.includes('ไปแล้ว') ? 'text-red-500' : 'text-white'
                    }`}>
                      {status.includes('เชิญคนถัดไป') ? 'READY TO SCAN' : 
                       status.includes('พบข้อมูลการสแกน') ? 'ALREADY SCANNED' : 
                       status.includes('ไม่พบรายชื่อ') ? 'UNKNOWN FACE' : status.split('...')[0]}
                    </p>
                    <p className="text-sm lg:text-xl font-bold text-slate-400 tracking-wide">
                      {status}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <button onClick={stopCamera} className="bg-white/5 hover:bg-red-600/20 text-slate-500 hover:text-red-500 px-6 py-3 rounded-2xl text-xs font-black transition-all border border-white/5 uppercase tracking-widest">
                    Stop System
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Feed Section (Visible on all screens) */}
      <div className="flex w-full lg:w-80 xl:w-96 flex-col bg-slate-900/40 backdrop-blur-2xl rounded-[32px] lg:rounded-[48px] border border-white/10 overflow-hidden shadow-2xl h-[35vh] lg:h-full">
        <div className="p-8 flex items-center justify-between bg-white/5 border-b border-white/5">
          <div className="flex items-center gap-3">
             <UserCheck className="text-green-400" />
             <h3 className="font-black text-white tracking-tight uppercase">Recent Scan</h3>
          </div>
          <button onClick={() => setScanFeed([])} className="text-slate-500 hover:text-red-400 transition-colors">
            <Trash2 size={18} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
          {scanFeed.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-600 italic">
               <Loader2 className="animate-spin mb-4 opacity-20" size={32} />
               <p>ยังไม่มีข้อมูลสแกนในรอบนี้</p>
            </div>
          ) : (
            scanFeed.map((scan, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 animate-in slide-in-from-right duration-500">
                <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-400 font-bold shrink-0">
                  {scan.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-white font-bold truncate">{scan.name}</p>
                  <p className="text-[10px] text-slate-500 font-medium">{scan.time} • {scan.session}</p>
                </div>
                <div className="text-green-500">
                  <CheckCircle size={16} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* SUCCESS MODAL (Middle Large) */}
      {matchingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xl animate-in fade-in duration-300 p-6">
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 p-8 lg:p-12 rounded-[40px] lg:rounded-[50px] border-4 border-blue-500/40 shadow-[0_0_100px_rgba(59,130,246,0.5)] text-center scale-100 lg:scale-110 animate-in zoom-in-95 duration-300 w-full max-w-lg">
            <div className="w-24 h-24 lg:w-32 lg:h-32 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(34,197,94,0.4)]">
              <CheckCircle size={48} className="text-white lg:hidden" />
              <CheckCircle size={64} className="text-white hidden lg:block" />
            </div>
            <h1 className="text-4xl lg:text-6xl font-black text-white mb-4 tracking-tighter uppercase">สแกนสำเร็จ</h1>
            <p className="text-2xl lg:text-3xl text-blue-300 font-bold mb-2 tracking-tight">คุณ {matchingUser}</p>
            <p className="text-lg lg:text-xl text-slate-500 font-medium mb-12">เวลาบันทึก: {new Date().toLocaleTimeString('th-TH')}</p>
            
            <div className="pt-8 border-t border-white/10">
              <p className="text-sm lg:text-lg text-slate-400 animate-pulse font-bold tracking-widest uppercase">Next person in 3s...</p>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>

    </div>
  );
}
