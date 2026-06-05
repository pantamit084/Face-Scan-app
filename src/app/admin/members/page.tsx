import FaceRegister from '@/components/FaceRegister';
import { UserPlus } from 'lucide-react';

export default function MembersPage() {
  return (
    <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-600/20">
          <UserPlus size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase italic">Add Member</h2>
          <p className="text-slate-500 font-medium">ลงทะเบียนสมาชิกใหม่เข้าสู่ระบบสแกนใบหน้า</p>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl border border-white/5 p-4 lg:p-8">
         <FaceRegister />
      </div>

      <div className="mt-8 p-6 bg-blue-50 border border-blue-100 rounded-2xl text-blue-800 text-sm">
        <p className="font-bold mb-1">💡 คำแนะนำการลงทะเบียน:</p>
        <ul className="list-disc list-inside space-y-1 opacity-80">
          <li>กรุณากรอกชื่อ-นามสกุลให้ชัดเจน</li>
          <li>ให้สมาชิกยืนในที่ที่มีแสงสว่างเพียงพอและไม่ย้อนแสง</li>
          <li>พยายามให้ใบหน้าอยู่ในกรอบที่กำหนดขณะทำการสแกน</li>
        </ul>
      </div>
    </div>
  );
}
