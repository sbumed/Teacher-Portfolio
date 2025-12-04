
import React, { useEffect, useState } from 'react';
import { User, TrainingRecord } from '../types';
import { authService } from '../services/authService';
import { LogOut, Users, Clock, Award, Search, School } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TeacherStats {
  user: User;
  totalHours: number;
  courseCount: number;
  lastActive: string;
}

interface AdminDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, onLogout }) => {
  const [stats, setStats] = useState<TeacherStats[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Fetch all users and aggregate their data
    const users = authService.getUsers();
    const teacherStats: TeacherStats[] = users
      .filter(u => u.role !== 'ผู้ดูแลระบบ') // Exclude admin from list
      .map(u => {
        const storageKey = `teacher_portfolio_data_${u.id}`;
        const dataStr = localStorage.getItem(storageKey);
        const records: TrainingRecord[] = dataStr ? JSON.parse(dataStr) : [];
        
        // Calculate completed hours only
        const completed = records.filter(r => r.status === 'completed' || !r.status);
        const totalHours = completed.reduce((acc, curr) => acc + curr.hours, 0);
        
        return {
          user: u,
          totalHours,
          courseCount: completed.length,
          lastActive: records.length > 0 ? records[0].date : '-' // Approximate
        };
      });

    setStats(teacherStats);
  }, []);

  const totalSystemHours = stats.reduce((acc, curr) => acc + curr.totalHours, 0);
  const totalTeachers = stats.length;
  const avgHours = totalTeachers > 0 ? (totalSystemHours / totalTeachers).toFixed(1) : 0;

  const filteredStats = stats.filter(s => 
    s.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.user.school.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Data for Chart (Top 5 Teachers by Hours)
  const chartData = [...stats]
    .sort((a, b) => b.totalHours - a.totalHours)
    .slice(0, 5)
    .map(s => ({
      name: s.user.name.split(' ')[0], // First name only for chart
      hours: s.totalHours
    }));

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Admin Header */}
      <header className="bg-slate-800 text-white px-8 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-3">
           <div className="bg-white/10 p-2 rounded-lg">
             <School className="w-6 h-6" />
           </div>
           <div>
             <h1 className="font-bold text-lg">ผู้ดูแลระบบ (Admin)</h1>
             <p className="text-xs text-slate-400">ระบบติดตามการพัฒนาวิชาชีพครู</p>
           </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="text-right hidden md:block">
             <div className="text-sm font-medium">{currentUser.name}</div>
             <div className="text-xs text-slate-400">{currentUser.school}</div>
           </div>
           <button 
             onClick={onLogout}
             className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition"
           >
             <LogOut className="w-4 h-4" />
             ออกจากระบบ
           </button>
        </div>
      </header>

      <main className="p-8 max-w-7xl mx-auto space-y-8">
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
              <div className="p-4 bg-blue-50 rounded-full text-blue-600">
                 <Users className="w-8 h-8" />
              </div>
              <div>
                 <div className="text-slate-500 text-sm font-medium">จำนวนครูทั้งหมด</div>
                 <div className="text-3xl font-bold text-slate-800">{totalTeachers}</div>
              </div>
           </div>
           
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
              <div className="p-4 bg-green-50 rounded-full text-green-600">
                 <Clock className="w-8 h-8" />
              </div>
              <div>
                 <div className="text-slate-500 text-sm font-medium">ชั่วโมงอบรมทั้งระบบ</div>
                 <div className="text-3xl font-bold text-slate-800">{totalSystemHours}</div>
              </div>
           </div>

           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
              <div className="p-4 bg-purple-50 rounded-full text-purple-600">
                 <Award className="w-8 h-8" />
              </div>
              <div>
                 <div className="text-slate-500 text-sm font-medium">ค่าเฉลี่ยชั่วโมง/คน</div>
                 <div className="text-3xl font-bold text-slate-800">{avgHours}</div>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           
           {/* Chart */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-1">
              <h3 className="font-bold text-slate-800 mb-4">Top 5 ครูที่มีชั่วโมงอบรมสูงสุด</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 12}} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="hours" fill="#0ea5e9" radius={[0, 4, 4, 0]} barSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
           </div>

           {/* Table */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-2">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                 <h3 className="font-bold text-slate-800">รายชื่อสมาชิก</h3>
                 <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input 
                      type="text" 
                      placeholder="ค้นหาชื่อ หรือ โรงเรียน..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                 </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                      <tr>
                         <th className="px-4 py-3 rounded-l-lg">ชื่อ-สกุล</th>
                         <th className="px-4 py-3">โรงเรียน/สังกัด</th>
                         <th className="px-4 py-3 text-center">หลักสูตร</th>
                         <th className="px-4 py-3 text-right rounded-r-lg">ชั่วโมงสะสม</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {filteredStats.map((stat) => (
                         <tr key={stat.user.id} className="hover:bg-slate-50 transition">
                            <td className="px-4 py-3">
                               <div className="flex items-center gap-3">
                                  <img src={stat.user.avatarUrl} alt="" className="w-8 h-8 rounded-full bg-slate-200" />
                                  <div>
                                     <div className="font-medium text-slate-800">{stat.user.name}</div>
                                     <div className="text-xs text-slate-500">{stat.user.role}</div>
                                  </div>
                               </div>
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600">{stat.user.school}</td>
                            <td className="px-4 py-3 text-center">
                               <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-medium">
                                 {stat.courseCount}
                               </span>
                            </td>
                            <td className="px-4 py-3 text-right font-bold text-primary-600">
                               {stat.totalHours}
                            </td>
                         </tr>
                      ))}
                      {filteredStats.length === 0 && (
                         <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-slate-400 text-sm">ไม่พบข้อมูล</td>
                         </tr>
                      )}
                   </tbody>
                </table>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
