
import React, { useState } from 'react';
import { TrainingRecord, User } from '../types';
import { MapPin, Mail, Award, Clock, BookOpen, Printer, ArrowLeft, Share2, Camera, Download, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface PublicPortfolioProps {
  user: User;
  trainings: TrainingRecord[];
  onBack: () => void;
  onUpdateUser: (user: User) => void;
}

const PublicPortfolio: React.FC<PublicPortfolioProps> = ({ user, trainings, onBack, onUpdateUser }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  
  const totalHours = trainings.reduce((acc, t) => acc + t.hours, 0);
  const currentYear = new Date().getFullYear() + 543;

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          const updatedUser = { ...user, avatarUrl: reader.result };
          onUpdateUser(updatedUser);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('portfolio-content');
    if (!element) return;

    setIsDownloading(true);

    try {
      // Create canvas from the element
      const canvas = await html2canvas(element, {
        scale: 2, // Increase scale for better resolution
        useCORS: true, // Enable CORS for external images (avatar)
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      
      // A4 size: 210mm x 297mm
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      // Add subsequent pages if content is long
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save(`Teacher-Portfolio-${user.name}.pdf`);
    } catch (error) {
      console.error("PDF Generation Error:", error);
      alert("เกิดข้อผิดพลาดในการสร้าง PDF กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      {/* Controls */}
      <div className="max-w-5xl mx-auto mb-6 flex justify-between items-center print:hidden flex-wrap gap-3">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-600 hover:text-primary-600 font-medium transition bg-white px-4 py-2 rounded-xl shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          กลับสู่แดชบอร์ด
        </button>
        <div className="flex gap-3">
           <button className="hidden sm:flex items-center gap-2 text-slate-600 hover:text-primary-600 font-medium transition bg-white px-4 py-2 rounded-xl shadow-sm">
            <Share2 className="w-4 h-4" />
            แชร์ลิงก์
          </button>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-white text-slate-700 px-4 py-2 rounded-xl shadow-sm hover:bg-slate-50 transition font-medium border border-slate-200"
          >
            <Printer className="w-4 h-4" />
            พิมพ์
          </button>
          <button 
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-xl shadow-sm hover:bg-primary-700 transition disabled:opacity-70 disabled:cursor-not-allowed font-medium"
          >
            {isDownloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isDownloading ? 'กำลังสร้าง PDF...' : 'ดาวน์โหลด PDF'}
          </button>
        </div>
      </div>

      {/* A4-like Container */}
      <div id="portfolio-content" className="max-w-5xl mx-auto bg-white shadow-xl rounded-none md:rounded-sm overflow-hidden min-h-[29.7cm] print:shadow-none print:w-full">
        
        {/* Header / Cover */}
        <div className="bg-slate-800 text-white p-8 md:p-12 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
           <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
              
              {/* Avatar Section with Edit Overlay */}
              <div className="relative group">
                <img 
                  src={user.avatarUrl} 
                  alt={user.name} 
                  crossOrigin="anonymous"
                  className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white/20 shadow-2xl object-cover bg-white"
                />
                <label className="absolute inset-0 rounded-full bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-4 border-transparent print:hidden">
                   <Camera className="w-8 h-8 text-white mb-1" />
                   <span className="text-[10px] text-white font-medium uppercase tracking-wide">เปลี่ยนรูป</span>
                   <input 
                     type="file" 
                     accept="image/*" 
                     onChange={handleAvatarChange} 
                     className="hidden" 
                   />
                </label>
              </div>

              <div className="text-center md:text-left flex-1">
                <h1 className="text-3xl md:text-4xl font-bold mb-2">{user.name}</h1>
                <p className="text-xl text-primary-200 font-medium mb-4">{user.role}</p>
                
                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-slate-300">
                   <div className="flex items-center gap-1">
                     <MapPin className="w-4 h-4" />
                     {user.school}
                   </div>
                   <div className="flex items-center gap-1">
                     <Mail className="w-4 h-4" />
                     {user.email}
                   </div>
                </div>
              </div>

              <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10 min-w-[150px] text-center">
                 <div className="text-xs text-slate-300 uppercase tracking-wider mb-1">ชั่วโมงสะสม</div>
                 <div className="text-3xl font-bold text-white">{totalHours}</div>
                 <div className="text-xs text-slate-300">ชั่วโมง</div>
              </div>
           </div>
        </div>

        {/* Content */}
        <div className="p-8 md:p-12">
          
          {/* Summary Section */}
          <div className="mb-10">
             <h2 className="text-lg font-bold text-slate-800 border-b-2 border-slate-100 pb-2 mb-4 flex items-center gap-2 uppercase tracking-wide">
               <Award className="w-5 h-5 text-primary-600" />
               สรุปผลงานการพัฒนาตนเอง
             </h2>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div className="text-slate-500 text-sm mb-1">จำนวนหลักสูตร</div>
                  <div className="text-2xl font-bold text-slate-800">{trainings.length} <span className="text-sm font-normal text-slate-500">หลักสูตร</span></div>
               </div>
               <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div className="text-slate-500 text-sm mb-1">ปีการศึกษา</div>
                  <div className="text-2xl font-bold text-slate-800">{currentYear}</div>
               </div>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div className="text-slate-500 text-sm mb-1">ประเภทหลัก</div>
                  <div className="text-xl font-bold text-slate-800 truncate">
                    {trainings.length > 0 ? trainings[0].type : '-'}
                  </div>
               </div>
             </div>
          </div>

          {/* Timeline / List */}
           <div className="mb-10">
             <h2 className="text-lg font-bold text-slate-800 border-b-2 border-slate-100 pb-2 mb-6 flex items-center gap-2 uppercase tracking-wide">
               <BookOpen className="w-5 h-5 text-primary-600" />
               ประวัติการอบรมและพัฒนาวิชาชีพ
             </h2>
             
             <div className="space-y-6">
               {trainings.length === 0 ? (
                 <p className="text-slate-500 text-center italic py-10">ยังไม่มีข้อมูลการอบรม</p>
               ) : (
                 trainings.map((t) => (
                   <div key={t.id} className="flex gap-4 group break-inside-avoid">
                      <div className="w-24 flex-shrink-0 text-right pt-1 hidden md:block">
                         <div className="text-sm font-bold text-slate-700">{t.date}</div>
                         <div className="text-xs text-slate-400">{t.hours} ชั่วโมง</div>
                      </div>
                      
                      {/* Timeline Line */}
                      <div className="w-4 relative flex-shrink-0 hidden md:flex justify-center">
                         <div className="h-full w-px bg-slate-200"></div>
                         <div className="w-3 h-3 rounded-full bg-primary-500 border-2 border-white absolute top-1.5"></div>
                      </div>

                      <div className="flex-1 bg-white pb-6 border-b border-slate-50 last:border-0">
                         <div className="md:hidden mb-1 flex items-center gap-2 text-sm text-slate-500">
                            <Clock className="w-3 h-3" /> {t.date} • {t.hours} ชม.
                         </div>
                         <h3 className="text-lg font-bold text-slate-800 mb-1">{t.title}</h3>
                         <div className="text-sm text-primary-700 font-medium mb-2 bg-primary-50 inline-block px-2 py-0.5 rounded">
                           {t.organizer}
                         </div>
                         <p className="text-slate-600 text-sm leading-relaxed">
                           <span className="font-semibold text-slate-700">ประเภท:</span> {t.type}<br/>
                           {t.summary && <span className="block mt-1 text-slate-500">"{t.summary}"</span>}
                         </p>
                      </div>
                   </div>
                 ))
               )}
             </div>
           </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-8 text-center border-t border-slate-100 print:hidden">
           <p className="text-slate-400 text-sm">Teacher Portfolio System &copy; {currentYear}</p>
        </div>
      </div>
    </div>
  );
};

export default PublicPortfolio;
