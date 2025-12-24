import React from 'react';
import { Shield, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const LoginScreen: React.FC = () => {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="z-10 w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-8 animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-28 h-28 bg-white rounded-3xl shadow-lg shadow-emerald-900/40 mb-6 p-4 border-4 border-emerald-500/20">
            <img 
              src="https://web.idt.psru.ac.th/2023/wp-content/uploads/2023/02/IDT-Logo-2023.png" 
              alt="IDT Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold text-zinc-100 mb-2">ระบบจัดการครุภัณฑ์</h1>
          <p className="text-zinc-500 text-sm">โครงการจัดตั้งสถาบันเทคโนโลยีดิจิทัล<br/>มหาวิทยาลัยราชภัฏพิบูลสงคราม</p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={() => login('admin')}
            className="w-full group flex items-center justify-between p-4 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-500/50 rounded-xl transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500/20 transition-colors">
                <Shield className="w-6 h-6 text-emerald-500" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors">ผู้ดูแลระบบ</div>
                <div className="text-xs text-zinc-500">จัดการข้อมูล เพิ่ม ลบ แก้ไข และสแกน</div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-zinc-600 group-hover:text-emerald-500 transition-colors" />
          </button>

          <button 
            onClick={() => login('viewer')}
            className="w-full group flex items-center justify-between p-4 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-teal-500/50 rounded-xl transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-teal-500/10 rounded-lg group-hover:bg-teal-500/20 transition-colors">
                <User className="w-6 h-6 text-teal-500" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-zinc-200 group-hover:text-teal-400 transition-colors">ผู้เข้าชม</div>
                <div className="text-xs text-zinc-500">ดู Dashboard และรายการครุภัณฑ์เท่านั้น</div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-zinc-600 group-hover:text-teal-500 transition-colors" />
          </button>
        </div>

        <div className="mt-8 text-center">
            <p className="text-xs text-zinc-600">Smart Asset Management System v1.0</p>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;