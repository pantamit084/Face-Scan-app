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
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${colorClass} bg-opacity-10`}>
          <Icon className={colorClass.replace('bg-', 'text-')} size={24} />
        </div>
        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{title}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-black text-slate-800">{value}</span>
        <span className="text-slate-400 text-sm">/ {total}</span>
      </div>
      <div className="mt-4 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
        <div 
          className={`h-full ${colorClass.replace('bg-', 'bg-opacity-100 bg-')}`} 
          style={{ width: `${(value / (total || 1)) * 100}%` }} 
        />
      </div>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase italic">Overview</h2>
          <p className="text-slate-500 font-medium">สรุปข้อมูลการเข้าประชุมประจำวันที่ {new Date().toLocaleDateString('th-TH')}</p>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
        >
          รีเฟรชข้อมูล
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Morning Chart Section */}
        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-2 h-8 bg-emerald-500 rounded-full" />
            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Morning Session</h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={morningChart} 
                  innerRadius={80} 
                  outerRadius={110} 
                  paddingAngle={8} 
                  dataKey="value"
                  stroke="none"
                  cornerRadius={10}
                >
                  {morningChart.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-emerald-500 rounded-full" />
              <span className="text-sm font-bold text-slate-600">สแกนแล้ว: {data.morning.scanned}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-slate-200 rounded-full" />
              <span className="text-sm font-bold text-slate-400">ยังไม่สแกน: {data.morning.total - data.morning.scanned}</span>
            </div>
          </div>
        </div>

        {/* Afternoon Chart Section */}
        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-2 h-8 bg-orange-500 rounded-full" />
            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Afternoon Session</h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={afternoonChart} 
                  innerRadius={80} 
                  outerRadius={110} 
                  paddingAngle={8} 
                  dataKey="value"
                  stroke="none"
                  cornerRadius={10}
                >
                  {afternoonChart.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === 0 ? '#f59e0b' : '#f1f5f9'} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                   itemStyle={{ fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full" />
              <span className="text-sm font-bold text-slate-600">สแกนแล้ว: {data.afternoon.scanned}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-slate-200 rounded-full" />
              <span className="text-sm font-bold text-slate-400">ยังไม่สแกน: {data.afternoon.total - data.afternoon.scanned}</span>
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
