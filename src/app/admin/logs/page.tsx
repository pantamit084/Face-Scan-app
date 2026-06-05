'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Database, Download, Calendar, Search, MapPin } from 'lucide-react';

export default function LogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  // Get current date in Thailand (UTC+7) in YYYY-MM-DD format
  const todayStr = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Asia/Bangkok' }).format(new Date());
  const [dateFilter, setDateFilter] = useState(todayStr);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('date', dateFilter)
        .order('time', { ascending: false });
      
      if (data) setLogs(data);
      setLoading(false);
    };
    fetchLogs();
  }, [dateFilter]);

  const handleExportCSV = () => {
    if (logs.length === 0) return;
    
    const headers = ['Name', 'Date', 'Time', 'Latitude', 'Longitude', 'Session/Link'];
    const csvRows = logs.map(log => [
      `"${log.name}"`, 
      log.date, 
      log.time, 
      log.latitude || '', 
      log.longitude || '', 
      `"${log.map_link || ''}"`
    ].join(','));
    
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // Add BOM for Excel Thai support
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `face-scan-logs-${dateFilter}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-600 rounded-2xl text-white shadow-lg shadow-emerald-600/20">
            <Database size={24} />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase italic">Scan Logs</h2>
            <p className="text-slate-500 font-medium">ประวัติการสแกนใบหน้าและลงเวลาเข้าร่วมประชุม</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 px-3 text-slate-400 border-r border-slate-100">
            <Calendar size={18} />
            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent border-none outline-none text-slate-700 font-bold text-sm cursor-pointer"
            />
          </div>
          <button 
            onClick={handleExportCSV}
            disabled={logs.length === 0}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-md shadow-emerald-600/10 active:scale-95"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="p-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">Name / สมาชิก</th>
                <th className="p-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">Time / เวลา</th>
                <th className="p-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">Location / พิกัด</th>
                <th className="p-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center">
                    <div className="flex flex-col items-center gap-3 opacity-20">
                      <Search className="animate-bounce" size={32} />
                      <p className="font-bold uppercase tracking-widest text-xs">กำลังค้นหาข้อมูล...</p>
                    </div>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-400">
                      <Database size={32} className="opacity-20" />
                      <p className="font-bold">ไม่พบข้อมูลการสแกนในวันที่ {new Date(dateFilter).toLocaleDateString('th-TH')}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-black text-sm border border-blue-100 group-hover:scale-110 transition-transform">
                          {log.name.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-800">{log.name}</span>
                      </div>
                    </td>
                    <td className="p-6 text-slate-600 font-medium">
                      <div className="flex flex-col">
                        <span className="text-slate-800 font-bold">{log.time}</span>
                        <span className="text-[10px] text-slate-400 uppercase tracking-tighter">{log.date}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      {log.latitude && log.longitude ? (
                        <a 
                          href={`https://www.google.com/maps?q=${log.latitude},${log.longitude}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-xs font-bold text-blue-500 hover:text-blue-700 hover:underline"
                        >
                          <MapPin size={14} /> Open Maps
                        </a>
                      ) : (
                        <span className="text-slate-400 text-xs italic">No GPS data</span>
                      )}
                    </td>
                    <td className="p-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        log.map_link?.includes('MORNING') ? 'bg-emerald-100 text-emerald-700' :
                        log.map_link?.includes('AFTERNOON') ? 'bg-orange-100 text-orange-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {log.map_link?.replace('Session: ', '') || 'SUCCESS'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <p className="mt-6 text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest">
        Total {logs.length} Records found for this date
      </p>
    </div>
  );
}
