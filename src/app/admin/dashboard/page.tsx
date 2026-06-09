'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, Clock, CheckCircle, XCircle } from 'lucide-react';
import ReportTester from '@/components/ReportTester';

export default function DashboardPage() {
  const [data, setData] = useState({
    morning: { scanned: 0, total: 0 },
    afternoon: { scanned: 0, total: 0 },
    loading: true
  });

  useEffect(() => {
    const fetchData = async () => {
      // Get current date in Thailand (UTC+7) in YYYY-MM-DD format
      const today = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Asia/Bangkok' }).format(new Date());
      
      const [usersRes, attendanceRes] = await Promise.all([
        supabase.from('users').select('id', { count: 'exact' }),
        supabase.from('attendance').select('*').eq('date', today)
      ]);

      const totalUsers = usersRes.count || 0;
      const logs = attendanceRes.data || [];
      
      let morningScans = 0;
      let afternoonScans = 0;
      
      logs.forEach(log => {
        const hour = parseInt(log.time.split(':')[0], 10);
        if (hour < 12) morningScans++;
        else afternoonScans++;
      });

      setData({
        morning: { scanned: morningScans, total: totalUsers },
        afternoon: { scanned: afternoonScans, total: totalUsers },
        loading: false
      });
    };
    
    fetchData();
  }, []);

  if (data.loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center animate-pulse">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">กำลังโหลดข้อมูล Dashboard...</p>
      </div>
    );
  }

  const morningChart = [
    { name: 'สแกนแล้ว', value: data.morning.scanned },
    { name: 'ยังไม่สแกน', value: Math.max(0, data.morning.total - data.morning.scanned) }
  ];

  const afternoonChart = [
    { name: 'สแกนแล้ว', value: data.afternoon.scanned },
    { name: 'ยังไม่สแกน', value: Math.max(0, data.afternoon.total - data.afternoon.scanned) }
  ];

  const COLORS = ['#10b981', '#f1f5f9']; // Emerald-500, Slate-100

  const StatCard = ({ title, value, total, icon: Icon, colorClass }: any) => (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${colorClass} bg-opacity-10`}>
          <Icon className={colorClass.replace('bg-', 'text-')} size={24} />
        </div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-black text-slate-800 tracking-tight">{value}</span>
        <span className="text-slate-400 text-xs font-bold">/ {total}</span>
      </div>
      <div className="mt-4 w-full bg-slate-50 h-2 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ${colorClass.replace('bg-', 'bg-opacity-100 bg-')}`} 
          style={{ width: `${(value / (total || 1)) * 100}%` }} 
        />
      </div>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black text-slate-800 tracking-tight uppercase italic">Overview</h2>
          <p className="text-slate-500 font-bold text-sm">สรุปข้อมูลการเข้าประชุมประจำวันที่ {new Date().toLocaleDateString('th-TH')}</p>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="w-full sm:w-auto px-6 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm active:scale-95"
        >
          รีเฟรชข้อมูล
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        <StatCard 
          title="สมาชิกทั้งหมด" 
          value={data.morning.total} 
          total={data.morning.total} 
          icon={Users} 
          colorClass="bg-blue-600" 
        />
        <StatCard 
          title="สแกนรอบเช้า" 
          value={data.morning.scanned} 
          total={data.morning.total} 
          icon={CheckCircle} 
          colorClass="bg-emerald-500" 
        />
        <StatCard 
          title="สแกนรอบบ่าย" 
          value={data.afternoon.scanned} 
          total={data.afternoon.total} 
          icon={Clock} 
          colorClass="bg-orange-500" 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Morning Chart Section */}
        <div className="bg-white p-6 sm:p-10 rounded-[40px] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-2 h-10 bg-emerald-500 rounded-full" />
            <div>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Morning Session</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">07:00 - 10:00</p>
            </div>
          </div>
          <div className="h-64 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={morningChart} 
                  innerRadius={70} 
                  outerRadius={100} 
                  paddingAngle={8} 
                  dataKey="value"
                  stroke="none"
                  cornerRadius={12}
                >
                  {morningChart.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', padding: '16px' }}
                  itemStyle={{ fontWeight: '800', fontSize: '14px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.4)]" />
              <span className="text-xs font-bold text-slate-600">สแกนแล้ว: {data.morning.scanned}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-slate-100 rounded-full" />
              <span className="text-xs font-bold text-slate-400">ยังไม่สแกน: {data.morning.total - data.morning.scanned}</span>
            </div>
          </div>
        </div>

        {/* Afternoon Chart Section */}
        <div className="bg-white p-6 sm:p-10 rounded-[40px] border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-2 h-10 bg-orange-500 rounded-full" />
            <div>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Afternoon Session</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">12:45 - 14:30</p>
            </div>
          </div>
          <div className="h-64 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={afternoonChart} 
                  innerRadius={70} 
                  outerRadius={100} 
                  paddingAngle={8} 
                  dataKey="value"
                  stroke="none"
                  cornerRadius={12}
                >
                  {afternoonChart.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === 0 ? '#f59e0b' : '#f1f5f9'} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', padding: '16px' }}
                   itemStyle={{ fontWeight: '800', fontSize: '14px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.4)]" />
              <span className="text-xs font-bold text-slate-600">สแกนแล้ว: {data.afternoon.scanned}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-slate-100 rounded-full" />
              <span className="text-xs font-bold text-slate-400">ยังไม่สแกน: {data.afternoon.total - data.afternoon.scanned}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <ReportTester />
      </div>
    </div>
  );
}
