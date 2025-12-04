
import React, { useState, useRef } from 'react';
import { User } from '../types';
import { dataService } from '../services/dataService';
import { Camera, Save, X, User as UserIcon, School, GraduationCap, Mail, Loader2, Hash, Lock, ChevronDown, ChevronUp, AlertCircle, Eye, EyeOff, UploadCloud, Download } from 'lucide-react';

interface ProfileEditProps {
  user: User;
  onSave: (updatedUser: User) => void;
  onCancel: () => void;
}

const ProfileEdit: React.FC<ProfileEditProps> = ({ user, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    role: user.role,
    school: user.school,
    email: user.email, 
    username: user.username,
  });
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  
  // Password Change State
  const [isChangePasswordExpanded, setIsChangePasswordExpanded] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  // Visibility States
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatarUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExport = () => {
    const json = dataService.exportUserData(user.id);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `teacher-portfolio-backup-${user.username}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        try {
            const text = await file.text();
            const success = dataService.importUserData(text);
            if (success) {
                alert('นำเข้าข้อมูลเรียบร้อยแล้ว ระบบจะทำการรีเฟรช');
                window.location.reload();
            } else {
                alert('รูปแบบไฟล์ไม่ถูกต้อง');
            }
        } catch (err) {
            alert('เกิดข้อผิดพลาดในการอ่านไฟล์');
        }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');
    
    let newPassword = user.password;

    // Password Validation
    if (isChangePasswordExpanded) {
        if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
            setError('กรุณากรอกข้อมูลรหัสผ่านให้ครบถ้วน');
            setIsSaving(false);
            return;
        }
        if (passwordData.currentPassword !== user.password) {
            setError('รหัสผ่านปัจจุบันไม่ถูกต้อง');
            setIsSaving(false);
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError('รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน');
            setIsSaving(false);
            return;
        }
        newPassword = passwordData.newPassword;
    }
    
    // Simulate network delay
    setTimeout(() => {
      onSave({
        ...user,
        name: formData.name,
        role: formData.role,
        school: formData.school,
        email: formData.email,
        avatarUrl: avatarUrl,
        password: newPassword // Update password
      });
      setIsSaving(false);
    }, 600);
  };

  return (
    <div className="max-w-2xl mx-auto animate-in slide-in-from-bottom-4 duration-500 pb-10">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Header / Cover - Pink Gradient */}
        <div className="bg-gradient-to-r from-pink-300 to-pink-500 h-32 relative">
           <button 
             type="button"
             onClick={onCancel}
             className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition"
           >
             <X className="w-5 h-5" />
           </button>
        </div>

        <form onSubmit={handleSubmit} className="px-8 pb-8">
          {/* Avatar Upload - Floating */}
          <div className="relative -mt-12 mb-6 w-fit mx-auto">
            <div className="w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden bg-pink-50">
              <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
            </div>
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 bg-pink-500 text-white p-2 rounded-full shadow-lg hover:bg-pink-600 transition hover:scale-105"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleImageUpload}
            />
          </div>

          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">แก้ไขข้อมูลส่วนตัว</h2>
            <p className="text-slate-500 text-sm">อัปเดตข้อมูลโปรไฟล์และรหัสผ่านของคุณ</p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
            </div>
          )}

          <div className="space-y-5">
            {/* General Info Fields */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อ-นามสกุล</label>
              <div className="relative">
                 <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                 <input
                   type="text"
                   required
                   value={formData.name}
                   onChange={e => setFormData({...formData, name: e.target.value})}
                   className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
                 />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อผู้ใช้ (Username)</label>
                 <div className="relative">
                   <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                   <input
                     type="text"
                     disabled
                     value={formData.username}
                     className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-500 cursor-not-allowed"
                   />
                 </div>
               </div>

               <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">อีเมล (ติดต่อ)</label>
                 <div className="relative">
                   <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                   <input
                     type="email"
                     value={formData.email}
                     onChange={e => setFormData({...formData, email: e.target.value})}
                     className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
                   />
                 </div>
               </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ตำแหน่ง/วิทยฐานะ</label>
               <div className="relative">
                 <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                 <input
                   type="text"
                   required
                   value={formData.role}
                   onChange={e => setFormData({...formData, role: e.target.value})}
                   className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
                 />
               </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">โรงเรียน/สังกัด</label>
              <div className="relative">
                 <School className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                 <input
                   type="text"
                   required
                   value={formData.school}
                   onChange={e => setFormData({...formData, school: e.target.value})}
                   className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
                 />
               </div>
            </div>
          </div>

          {/* Password Change Section */}
          <div className="mt-8 pt-6 border-t border-slate-100">
             <button 
               type="button"
               onClick={() => setIsChangePasswordExpanded(!isChangePasswordExpanded)}
               className="flex items-center justify-between w-full text-left mb-4 group"
             >
                <div className="flex items-center gap-2 text-slate-800 font-semibold">
                   <div className={`p-1.5 rounded-lg ${isChangePasswordExpanded ? 'bg-pink-50 text-pink-600' : 'bg-slate-100 text-slate-500 group-hover:text-slate-700'}`}>
                      <Lock className="w-4 h-4" />
                   </div>
                   เปลี่ยนรหัสผ่าน
                </div>
                {isChangePasswordExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
             </button>

             {isChangePasswordExpanded && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-200 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่านปัจจุบัน</label>
                      <div className="relative">
                        <input
                          type={showCurrentPass ? "text" : "password"}
                          value={passwordData.currentPassword}
                          onChange={e => setPasswordData({...passwordData, currentPassword: e.target.value})}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition bg-white text-black pr-10"
                          placeholder="••••••••"
                        />
                        <button
                            type="button"
                            onClick={() => setShowCurrentPass(!showCurrentPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                        >
                            {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่านใหม่</label>
                          <div className="relative">
                            <input
                              type={showNewPass ? "text" : "password"}
                              value={passwordData.newPassword}
                              onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})}
                              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition bg-white text-black pr-10"
                              placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowNewPass(!showNewPass)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                            >
                                {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                       </div>
                       <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">ยืนยันรหัสผ่านใหม่</label>
                          <div className="relative">
                            <input
                              type={showConfirmPass ? "text" : "password"}
                              value={passwordData.confirmPassword}
                              onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition bg-white text-black pr-10"
                              placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPass(!showConfirmPass)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                            >
                                {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                       </div>
                    </div>
                </div>
             )}
          </div>

          <div className="flex justify-end gap-3 mt-8">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2.5 text-slate-600 font-medium hover:bg-slate-50 rounded-xl transition"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 shadow-md hover:shadow-lg transition flex items-center gap-2 disabled:opacity-70"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isSaving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100">
             <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-primary-500" />
                สำรองและกู้คืนข้อมูล (ย้ายเครื่อง)
             </h3>
             <p className="text-slate-500 text-sm mb-4">ดาวน์โหลดข้อมูลของคุณเก็บไว้เป็นไฟล์ เพื่อนำไปเปิดในอุปกรณ์อื่น</p>
             
             <div className="flex gap-4">
                 <button
                    type="button"
                    onClick={handleExport}
                    className="flex-1 border border-slate-200 bg-white text-slate-700 py-3 rounded-xl font-medium hover:bg-slate-50 hover:border-slate-300 transition flex items-center justify-center gap-2"
                 >
                    <Download className="w-4 h-4" />
                    ส่งออกข้อมูล (Backup)
                 </button>
                 <label className="flex-1 border border-primary-200 bg-primary-50 text-primary-700 py-3 rounded-xl font-medium hover:bg-primary-100 transition flex items-center justify-center gap-2 cursor-pointer">
                    <UploadCloud className="w-4 h-4" />
                    นำเข้าข้อมูล (Restore)
                    <input type="file" accept=".json" onChange={handleImport} className="hidden" />
                 </label>
             </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default ProfileEdit;
