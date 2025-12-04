
import React, { useState } from 'react';
import { authService } from '../services/authService';
import { LogIn, UserPlus, User } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: () => void;
  onRegisterClick: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, onRegisterClick }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await authService.login(username, password);
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
        <div className="bg-gradient-to-b from-primary-600 to-primary-500 p-8 text-center text-white relative overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-10 -mb-10 blur-xl"></div>

          <div className="relative z-10">
            <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl p-3 border-4 border-white/30">
              {/* 
                  TODO: เปลี่ยน URL ด้านล่างเป็นลิงก์รูปตราโรงเรียนของคุณ 
                  หากมีไฟล์ในเครื่องให้นำไปฝากไฟล์และนำ Link มาใส่ หรือ import เข้ามา
              */}
              <img 
                src="https://i.postimg.cc/J0pgkhH0/loko-mi-m-ph-n.gif" 
                alt="ตราโรงเรียน" 
                className="w-full h-full object-contain drop-shadow-sm"
                onError={(e) => {
                  e.currentTarget.src = "https://via.placeholder.com/150?text=School+Logo";
                }}
              />
            </div>
            <h1 className="text-2xl font-bold mb-1 drop-shadow-md">Teacher Portfolio</h1>
            <p className="text-primary-50 text-sm font-medium bg-primary-700/30 inline-block px-3 py-1 rounded-full backdrop-blur-sm">
              โรงเรียนคลองกระทุ่มราษฎร์อุทิศ
            </p>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-6 text-center">เข้าสู่ระบบ</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg text-center border border-red-100">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อผู้ใช้ (Username)</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition bg-slate-50 focus:bg-white text-slate-900 placeholder-slate-400"
                  placeholder="เช่น teacher, admin"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่าน</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition bg-slate-50 focus:bg-white text-slate-900 placeholder-slate-400"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-600 text-white py-3 rounded-xl font-medium hover:bg-primary-700 transition flex items-center justify-center gap-2 shadow-lg shadow-primary-500/30 disabled:opacity-70"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  เข้าสู่ระบบ
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
             <p className="text-slate-500 text-sm mb-3">ยังไม่มีบัญชีใช่ไหม?</p>
             <button 
               onClick={onRegisterClick}
               className="text-primary-600 font-medium text-sm hover:text-primary-700 flex items-center justify-center gap-1 mx-auto"
             >
               <UserPlus className="w-4 h-4" />
               สมัครสมาชิกใหม่
             </button>
          </div>

          <div className="mt-4 text-center">
             <p className="text-xs text-slate-400">บัญชีทดสอบ: admin (admin), teacher (password), arissa (password)</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
