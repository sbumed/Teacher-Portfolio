
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';
import { TrainingRecord } from '../types';

interface CalendarViewProps {
  trainings: TrainingRecord[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ trainings }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const monthNames = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setSelectedDate(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setSelectedDate(null);
  };

  const getEventsForDate = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return trainings.filter(t => t.date === dateStr);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && 
           currentDate.getMonth() === today.getMonth() && 
           currentDate.getFullYear() === today.getFullYear();
  };

  // Calculate upcoming events (next 30 days from NOW, not calendar view)
  const upcomingEvents = trainings
    .filter(t => {
        const tDate = new Date(t.date);
        const now = new Date();
        now.setHours(0,0,0,0);
        return tDate >= now && t.status === 'registered';
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const renderCalendarDays = () => {
    const days = [];
    
    // Empty cells for previous month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 bg-slate-50/50 border border-slate-100"></div>);
    }

    // Days of current month
    for (let day = 1; day <= daysInMonth; day++) {
      const events = getEventsForDate(day);
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isSelected = selectedDate === dateStr;

      days.push(
        <div 
          key={day} 
          onClick={() => setSelectedDate(dateStr)}
          className={`h-24 border border-slate-100 p-2 relative cursor-pointer transition-all hover:bg-slate-50
            ${isToday(day) ? 'bg-primary-50' : 'bg-white'}
            ${isSelected ? 'ring-2 ring-primary-500 ring-inset' : ''}
          `}
        >
          <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full 
            ${isToday(day) ? 'bg-primary-600 text-white' : 'text-slate-700'}
          `}>
            {day}
          </span>
          
          <div className="mt-1 space-y-1">
            {events.map((ev, idx) => (
              <div key={idx} className={`text-[10px] px-1.5 py-0.5 rounded truncate font-medium
                ${ev.status === 'registered' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 'bg-green-100 text-green-800 border border-green-200'}
              `}>
                {ev.title}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return days;
  };

  const selectedEvents = selectedDate ? trainings.filter(t => t.date === selectedDate) : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Calendar Area */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 flex justify-between items-center border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <CalendarIcon className="text-primary-500" />
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear() + 543}
            </h2>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"><ChevronLeft /></button>
              <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600"><ChevronRight /></button>
            </div>
          </div>
          
          {/* Days Header */}
          <div className="grid grid-cols-7 text-center py-3 bg-slate-50 border-b border-slate-100 text-sm font-semibold text-slate-600">
            <div>อา</div><div>จ</div><div>อ</div><div>พ</div><div>พฤ</div><div>ศ</div><div>ส</div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-7">
            {renderCalendarDays()}
          </div>
        </div>

        {/* Sidebar: Upcoming & Details */}
        <div className="space-y-6">
           {/* Selected Date Details */}
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 min-h-[200px]">
              <h3 className="font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
                {selectedDate 
                  ? `กิจกรรมวันที่ ${new Date(selectedDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric'})}` 
                  : 'เลือกวันที่เพื่อดูรายละเอียด'}
              </h3>
              
              <div className="space-y-4">
                {selectedDate && selectedEvents.length === 0 && (
                  <p className="text-slate-400 text-sm text-center py-4">ไม่มีกิจกรรมในวันนี้</p>
                )}
                {selectedEvents.map(ev => (
                   <div key={ev.id} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div className={`text-xs font-bold px-2 py-0.5 rounded w-fit mb-2
                        ${ev.status === 'registered' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}
                      `}>
                        {ev.status === 'registered' ? 'ลงทะเบียนแล้ว' : 'สำเร็จแล้ว'}
                      </div>
                      <div className="font-semibold text-slate-800 mb-1">{ev.title}</div>
                      <div className="text-sm text-slate-500 flex items-center gap-1 mb-1">
                        <MapPin className="w-3 h-3" /> {ev.organizer}
                      </div>
                      <div className="text-sm text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {ev.hours} ชั่วโมง
                      </div>
                   </div>
                ))}
                {!selectedDate && (
                  <div className="text-slate-400 text-sm text-center py-4">
                    คลิกที่วันที่ในปฏิทินเพื่อดูกิจกรรม
                  </div>
                )}
              </div>
           </div>

           {/* Upcoming List */}
           <div className="bg-gradient-to-br from-primary-600 to-primary-700 p-6 rounded-2xl shadow-lg text-white">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                 <Clock className="w-5 h-5 text-primary-200" />
                 กิจกรรมที่กำลังจะถึง
              </h3>
              <div className="space-y-3">
                {upcomingEvents.length === 0 && (
                   <p className="text-primary-200 text-sm text-center">ไม่มีการอบรมเร็วๆ นี้</p>
                )}
                {upcomingEvents.slice(0, 3).map(ev => (
                  <div key={ev.id} className="bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10">
                    <div className="font-semibold text-sm mb-1">{ev.title}</div>
                    <div className="text-xs text-primary-100 flex justify-between">
                       <span>{new Date(ev.date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</span>
                       <span>{ev.hours} ชม.</span>
                    </div>
                  </div>
                ))}
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default CalendarView;
