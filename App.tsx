
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  FileText, 
  Calendar as CalendarIcon, 
  Search, 
  Menu,
  Award,
  TrendingUp,
  Clock,
  User as UserIcon,
  Bell,
  Settings,
  LogOut
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

import { ViewState, TrainingRecord, TrainingType, User, Notification } from './types';
import { authService } from './services/authService';
import { dataService } from './services/dataService';
import AIChat from './components/AIChat';
import TrainingLog from './components/TrainingLog';
import CourseSearch from './components/CourseSearch';
import PublicPortfolio from './components/PublicPortfolio';
import CalendarView from './components/CalendarView';
import ProfileEdit from './components/ProfileEdit';
import Login from './components/Login';
import Register from './components/Register';
import AdminDashboard from './components/AdminDashboard';

const COLORS = ['#0ea5e9', '#facc15', '#10b981', '#8b5cf6', '#f43f5e'];

const App: React.FC = () => {
  // Initialize user directly from storage
  const [user, setUser] = useState<User | null>(authService.getCurrentUser());
  const [isRegistering, setIsRegistering] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [trainings, setTrainings] = useState<TrainingRecord[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Notification State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotiOpen, setIsNotiOpen] = useState(false);

  // Load User Data Persistence using DataService
  useEffect(() => {
    if (user) {
      const loadedTrainings = dataService.getTrainings(user.id);
      setTrainings(loadedTrainings);
    }
  }, [user]);

  // Check for upcoming trainings to generate notifications
  useEffect(() => {
    if (user && trainings.length > 0) {
      const today = new Date();
      const newNotis: Notification[] = [];

      trainings.forEach(t => {
        if (t.status === 'registered') {
          const tDate = new Date(t.date);
          const diffTime = tDate.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays >= 0 && diffDays <= 3) {
            newNotis.push({
              id: `noti-${t.id}`,
              title: 'ใกล้ถึงวันอบรม!',
              message: `การอบรม "${t.title}" จะเริ่มในอีก ${diffDays === 0 ? 'วันนี้' : diffDays + ' วัน'}`,
              type: 'warning',
              date: new Date().toISOString(),
              isRead: false
            });
          }
        }
      });
      setNotifications(newNotis);
    }
  }, [trainings, user]);

  const handleSaveTraining = (record: TrainingRecord) => {
    const newTrainings = [record, ...trainings];
    setTrainings(newTrainings);
    // Persist via Service
    if (user) {
      dataService.saveTrainings(user.id, newTrainings);
    }
    setCurrentView(ViewState.DASHBOARD);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    authService.updateUser(updatedUser);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setCurrentView(ViewState.DASHBOARD);
    setIsRegistering(false);
  };

  // --- Auth Flow Rendering ---
  if (!user) {
    if (isRegistering) {
      return (
        <Register 
          onRegisterSuccess={(newUser) => {
            if (newUser) {
               setUser(newUser);
               setIsRegistering(false);
            } else {
               setIsRegistering(false);
            }
          }} 
          onBackToLogin={() => setIsRegistering(false)} 
        />
      );
    }
    return (
      <Login 
        onLoginSuccess={() => setUser(authService.getCurrentUser())}
        onRegisterClick={() => setIsRegistering(true)}
      />
    );
  }

  // --- Admin View ---
  if (user.role === 'ผู้ดูแลระบบ') {
    return <AdminDashboard currentUser={user} onLogout={handleLogout} />;
  }

  // --- Views Rendering ---

  if (currentView === ViewState.PUBLIC_PORTFOLIO && user) {
    return (
      <PublicPortfolio 
        user={user} 
        trainings={trainings.filter(t => t.status === 'completed' || !t.status)} 
        onBack={() => setCurrentView(ViewState.DASHBOARD)}
        onUpdateUser={handleUpdateUser}
      />
    );
  }

  // Calculate Stats for Dashboard
  const completedTrainings = trainings.filter(t => t.status === 'completed' || !t.status);
  const totalHours = completedTrainings.reduce((acc, curr) => acc + curr.hours, 0);
  const totalCourses = completedTrainings.length;
  
  // Chart Data Preparation
  const typeData = Object.values(TrainingType).map(type => ({
    name: type,
    value: completedTrainings.filter(t => t.type === type).length
  })).filter(d => d.value > 0);

  const monthlyData = completedTrainings.reduce((acc: any[], curr) => {
    const month = new Date(curr.date).toLocaleString('th-TH', { month: 'short' });
    const existing = acc.find(d => d.name === month);
    if (existing) {
      existing.hours += curr.hours;
    } else {
      acc.push({ name: month, hours: curr.hours });
    }
    return acc;
  }, []);

  const SidebarItem = ({ view, icon: Icon, label }: { view: ViewState, icon: any, label: string }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        currentView === view 
          ? 'bg-primary-50 text-primary-600 font-semibold shadow-sm' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
      }`}
    >
      <Icon className={`w-5 h-5 ${currentView === view ? 'text-primary-500' : 'text-slate-400'}`} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex bg-slate-50/50">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/20 z-40 lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white border-r border-slate-200 z-50 transform transition-transform duration-300 lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30 text-white font-bold text-xl overflow-hidden p-0.5">
            <img 
              src="https://i.postimg.cc/J0pgkhH0/loko-mi-m-ph-n.gif" 
              alt="School Logo" 
              className="w-full h-full object-contain rounded-lg" 
              onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement!.innerText = 'T';
              }}
            />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 leading-tight">Teacher<br/>Portfolio</h1>
          </div>
        </div>

        <div className="p-4 space-y-2 mt-4">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-4 mb-2">เมนูหลัก</div>
          <SidebarItem view={ViewState.DASHBOARD} icon={LayoutDashboard} label="แดชบอร์ด" />
          <SidebarItem view={ViewState.TRAINING_LOG} icon={PlusCircle} label="บันทึกการอบรม" />
          <SidebarItem view={ViewState.DOCUMENTS} icon={FileText} label="คลังเอกสาร" />
          <SidebarItem view={ViewState.COURSE_SEARCH} icon={Search} label="ค้นหาหลักสูตร" />
          <SidebarItem view={ViewState.CALENDAR} icon={CalendarIcon} label="ปฏิทิน" />
        </div>

        {/* Sidebar Footer: Profile and Logout */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-100 bg-white">
          <button 
            onClick={() => setCurrentView(ViewState.PROFILE)}
            className={`flex items-center gap-3 p-3 rounded-xl w-full transition-colors group text-left mb-2 ${currentView === ViewState.PROFILE ? 'bg-slate-100' : 'hover:bg-slate-50'}`}
          >
            <img src={user.avatarUrl} alt="Profile" className="w-8 h-8 rounded-full object-cover border border-slate-200 bg-white" />
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-medium text-slate-900 truncate">{user.name}</div>
              <div className="text-xs text-slate-500 truncate">ตั้งค่าโปรไฟล์</div>
            </div>
            <Settings className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
          </button>
          
          <button 
             onClick={handleLogout}
             className="w-full flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 p-2 rounded-xl transition text-sm font-medium border border-transparent hover:border-red-100"
           >
             <LogOut className="w-4 h-4" />
             ออกจากระบบ
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
          <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600">
            <Menu className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-semibold text-slate-800">
            {currentView === ViewState.DASHBOARD && 'ภาพรวม (Overview)'}
            {currentView === ViewState.TRAINING_LOG && 'บันทึกการอบรมใหม่'}
            {currentView === ViewState.COURSE_SEARCH && 'ค้นหาหลักสูตร'}
            {currentView === ViewState.DOCUMENTS && 'คลังเอกสาร (Documents)'}
            {currentView === ViewState.CALENDAR && 'ปฏิทินการอบรม'}
            {currentView === ViewState.PROFILE && 'ตั้งค่าโปรไฟล์'}
          </h2>
          
          <div className="flex items-center gap-3">
            
            {/* Notification Bell */}
            <div className="relative">
               <button 
                 onClick={() => setIsNotiOpen(!isNotiOpen)}
                 className="p-2 rounded-full hover:bg-slate-100 text-slate-500 relative"
               >
                 <Bell className="w-5 h-5" />
                 {notifications.length > 0 && (
                   <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                 )}
               </button>
               
               {isNotiOpen && (
                 <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-4 border-b border-slate-100 font-semibold text-slate-800 flex justify-between items-center">
                       <span>การแจ้งเตือน</span>
                       {notifications.length > 0 && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">{notifications.length}</span>}
                    </div>
                    <div className="max-h-[300px] overflow-y-auto p-2">
                       {notifications.length === 0 ? (
                         <div className="text-center py-8 text-slate-400 text-sm">ไม่มีการแจ้งเตือนใหม่</div>
                       ) : (
                         notifications.map(noti => (
                           <div key={noti.id} className="p-3 hover:bg-slate-50 rounded-lg transition cursor-pointer">
                              <div className="flex items-start gap-3">
                                 <div className="mt-1 w-2 h-2 rounded-full bg-red-500 flex-shrink-0"></div>
                                 <div>
                                   <div className="text-sm font-medium text-slate-800">{noti.title}</div>
                                   <div className="text-xs text-slate-500">{noti.message}</div>
                                 </div>
                              </div>
                           </div>
                         ))
                       )}
                    </div>
                 </div>
               )}
            </div>

            {currentView === ViewState.DASHBOARD && (
              <button 
                onClick={() => setCurrentView(ViewState.PUBLIC_PORTFOLIO)}
                className="hidden sm:flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-700 transition"
              >
                <UserIcon className="w-4 h-4" />
                ดู Portfolio ของฉัน
              </button>
            )}
          </div>
        </header>

        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
          
          {currentView === ViewState.DASHBOARD && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {/* Welcome Banner for Mobile */}
              <div className="sm:hidden bg-gradient-to-r from-slate-800 to-slate-700 text-white p-4 rounded-xl mb-4 flex justify-between items-center">
                  <div>
                    <div className="text-xs text-slate-300">สวัสดีคุณครู</div>
                    <div className="font-bold">{user.name}</div>
                  </div>
                  <button onClick={() => setCurrentView(ViewState.PUBLIC_PORTFOLIO)} className="bg-white/20 p-2 rounded-lg">
                    <UserIcon className="w-5 h-5" />
                  </button>
              </div>

              {/* Stats Grid (Bento) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group hover:border-primary-200 transition-colors">
                  <div className="absolute right-0 top-0 w-24 h-24 bg-primary-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                  <div className="relative z-10">
                    <div className="text-slate-500 text-sm font-medium mb-1">ชั่วโมงสะสมรวม</div>
                    <div className="text-4xl font-bold text-slate-800">{totalHours}</div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-sm text-green-600 font-medium bg-green-50 w-fit px-2 py-1 rounded-lg">
                    <TrendingUp className="w-4 h-4" /> +12% เทียบเทอมที่แล้ว
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group hover:border-secondary-200 transition-colors">
                   <div className="absolute right-0 top-0 w-24 h-24 bg-yellow-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                  <div className="relative z-10">
                    <div className="text-slate-500 text-sm font-medium mb-1">หลักสูตรที่สำเร็จ</div>
                    <div className="text-4xl font-bold text-slate-800">{totalCourses}</div>
                  </div>
                   <div className="mt-4 flex items-center gap-2 text-sm text-yellow-600 font-medium bg-yellow-50 w-fit px-2 py-1 rounded-lg">
                    <Award className="w-4 h-4" /> ครบตามเป้าหมาย
                  </div>
                </div>

                <div className="bg-gradient-to-br from-primary-500 to-primary-600 p-6 rounded-2xl shadow-lg shadow-primary-500/20 text-white md:col-span-2 flex items-center justify-between relative overflow-hidden">
                   <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                   <div className="relative z-10">
                     <h3 className="text-lg font-bold mb-2">คำแนะนำขั้นถัดไป</h3>
                     <p className="text-primary-100 text-sm mb-4 max-w-md">จากการวิเคราะห์ผลงาน คุณอาจสนใจคอร์ส "AI สำหรับการศึกษา" เพื่อเพิ่มชั่วโมงด้านเทคโนโลยี</p>
                     <button onClick={() => setCurrentView(ViewState.COURSE_SEARCH)} className="bg-white text-primary-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary-50 transition shadow-sm">
                       ค้นหาหลักสูตร
                     </button>
                   </div>
                   <div className="hidden lg:block relative z-10">
                      <Award className="w-24 h-24 text-white/20" />
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Charts */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800">ความก้าวหน้ารายเดือน (เฉพาะที่สำเร็จ)</h3>
                    <button className="text-slate-400 hover:text-primary-500 transition"><Clock className="w-5 h-5"/></button>
                  </div>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                        <Bar dataKey="hours" fill="#0ea5e9" radius={[6, 6, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Type Breakdown */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  <h3 className="font-bold text-slate-800 mb-6">สัดส่วนประเภทการอบรม</h3>
                  <div className="h-[250px] relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={typeData}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {typeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                      </PieChart>
                    </ResponsiveContainer>
                    {/* Center Text */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                       <div className="text-center">
                         <div className="text-2xl font-bold text-slate-800">{totalCourses}</div>
                         <div className="text-xs text-slate-400">รายการ</div>
                       </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    {typeData.map((entry, index) => (
                      <div key={entry.name} className="flex items-center justify-between text-sm">
                         <div className="flex items-center gap-2">
                           <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                           <span className="text-slate-600">{entry.name}</span>
                         </div>
                         <span className="font-medium text-slate-800">{entry.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent List */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-slate-800">ประวัติการอบรมล่าสุด</h3>
                  <button onClick={() => setCurrentView(ViewState.TRAINING_LOG)} className="text-sm text-primary-600 font-medium hover:text-primary-700">บันทึกเพิ่ม</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-xs text-slate-400 uppercase tracking-wider border-b border-slate-50">
                        <th className="pb-4 font-semibold pl-4">หลักสูตร</th>
                        <th className="pb-4 font-semibold">วันที่</th>
                        <th className="pb-4 font-semibold">ประเภท</th>
                        <th className="pb-4 font-semibold text-right pr-4">ชั่วโมง</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {trainings.slice(0, 5).map((t) => (
                        <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="py-4 pl-4">
                            <div className="font-medium text-slate-800 flex items-center gap-2">
                              {t.title}
                              {t.status === 'registered' && <span className="text-[10px] bg-yellow-100 text-yellow-700 px-1.5 rounded border border-yellow-200">รออบรม</span>}
                            </div>
                            <div className="text-xs text-slate-500">{t.organizer}</div>
                          </td>
                          <td className="py-4 text-sm text-slate-600">{t.date}</td>
                          <td className="py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                              ${t.type === TrainingType.TECHNOLOGY ? 'bg-blue-50 text-blue-700' : 
                                t.type === TrainingType.ACADEMIC ? 'bg-purple-50 text-purple-700' :
                                'bg-slate-100 text-slate-700'
                              }`}>
                              {t.type}
                            </span>
                          </td>
                          <td className="py-4 text-right pr-4 font-medium text-slate-800">{t.hours}</td>
                        </tr>
                      ))}
                      {trainings.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-slate-400 text-sm">ยังไม่มีข้อมูลการอบรม</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {currentView === ViewState.TRAINING_LOG && (
            <div className="animate-in slide-in-from-bottom-4 duration-500">
               <TrainingLog 
                onSave={handleSaveTraining}
                onCancel={() => setCurrentView(ViewState.DASHBOARD)}
               />
            </div>
          )}

          {currentView === ViewState.COURSE_SEARCH && (
             <CourseSearch />
          )}

          {currentView === ViewState.DOCUMENTS && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
              {completedTrainings.map((t) => (
                <div key={t.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group cursor-pointer">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary-100 transition-colors">
                    <FileText className="text-primary-600 w-6 h-6" />
                  </div>
                  <h3 className="font-medium text-slate-800 text-sm line-clamp-2 mb-2">{t.title}</h3>
                  <p className="text-xs text-slate-400">{t.date}</p>
                  <div className="mt-4 flex gap-2">
                    <button className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg flex-1 transition">ดูตัวอย่าง</button>
                  </div>
                </div>
              ))}
              {/* Add New Placeholder */}
              <button onClick={() => setCurrentView(ViewState.TRAINING_LOG)} className="border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center p-6 hover:border-primary-300 hover:bg-slate-50 transition-colors">
                <PlusCircle className="w-8 h-8 text-slate-300 mb-2" />
                <span className="text-sm text-slate-400 font-medium">เพิ่มเอกสารใหม่</span>
              </button>
            </div>
          )}
          
          {currentView === ViewState.CALENDAR && (
             <CalendarView trainings={trainings} />
          )}

          {/* Profile Edit View */}
          {currentView === ViewState.PROFILE && (
            <ProfileEdit 
              user={user}
              onSave={(updatedUser) => {
                handleUpdateUser(updatedUser);
                setCurrentView(ViewState.DASHBOARD);
              }}
              onCancel={() => setCurrentView(ViewState.DASHBOARD)}
            />
          )}

        </div>
      </main>

      {/* AI Chat Widget */}
      <AIChat />
    </div>
  );
};

export default App;
