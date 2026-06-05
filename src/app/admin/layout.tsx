'use client';

import React from 'react';
import Link from 'next/link';
import { LayoutGrid, Users, Settings, Database, LogOut } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const handleLogout = () => {
    document.cookie = 'admin_auth=; Max-Age=0; path=/';
    window.location.href = '/';
  };

  return (
    <div className="flex h-screen bg-slate-100 text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-200">
          <h1 className="text-xl font-bold text-slate-800">Admin Dashboard</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/admin/dashboard" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 transition-colors">
            <LayoutGrid size={20} /> Overview
          </Link>
          <Link href="/admin/members" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 transition-colors">
            <Users size={20} /> Add Member
          </Link>
          <Link href="/admin/logs" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 transition-colors">
            <Database size={20} /> Scan Logs
          </Link>
          <Link href="/admin/settings" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 text-slate-700 transition-colors">
            <Settings size={20} /> Settings
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-200">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 p-3 w-full rounded-lg hover:bg-red-50 text-red-600 transition-colors font-medium"
          >
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}
