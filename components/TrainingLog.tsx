
import React, { useState } from 'react';
import { TrainingRecord, TrainingType } from '../types';
import { Upload, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { scanCertificate } from '../services/geminiService';

interface TrainingLogProps {
  onSave: (record: TrainingRecord) => void;
  onCancel: () => void;
}

const TrainingLog: React.FC<TrainingLogProps> = ({ onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<TrainingRecord>>({
    type: TrainingType.ACADEMIC,
    hours: 1,
    status: 'completed'
  });
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setScanError(null);
      // Assuming if they upload a file, it's completed
      setFormData(prev => ({ ...prev, status: 'completed' }));

      // Only scan images
      if (selectedFile.type.startsWith('image/')) {
        setIsScanning(true);
        try {
          const base64 = await fileToBase64(selectedFile);
          const scannedData = await scanCertificate(base64, selectedFile.type);
          setFormData(prev => ({ ...prev, ...scannedData }));
        } catch (err) {
          setScanError("ไม่สามารถวิเคราะห์เกียรติบัตรอัตโนมัติได้ กรุณากรอกข้อมูลด้วยตนเอง");
        } finally {
          setIsScanning(false);
        }
      }
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          // Remove data:image/xxx;base64, prefix
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        }
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title && formData.date && formData.hours && formData.type && formData.organizer) {
      onSave({
        id: Date.now().toString(),
        title: formData.title,
        date: formData.date,
        hours: Number(formData.hours),
        type: formData.type as TrainingType,
        organizer: formData.organizer,
        summary: formData.summary || '',
        certificateUrl: file ? URL.createObjectURL(file) : undefined,
        status: formData.status as 'completed' | 'registered'
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-gradient-to-r from-primary-50 to-white p-8 border-b border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <FileText className="text-primary-500" />
          บันทึกข้อมูลการอบรม
        </h2>
        <p className="text-slate-500 mt-1">บันทึกประวัติการอบรมที่ผ่านมา หรือ ลงทะเบียนการอบรมล่วงหน้า</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {/* Status Selector */}
        <div className="flex gap-4 p-1 bg-slate-100 rounded-xl w-fit mb-4">
           <button 
             type="button"
             onClick={() => setFormData({...formData, status: 'completed'})}
             className={`px-4 py-2 rounded-lg text-sm font-medium transition ${formData.status === 'completed' ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             อบรมเสร็จสิ้นแล้ว
           </button>
           <button 
             type="button"
             onClick={() => setFormData({...formData, status: 'registered'})}
             className={`px-4 py-2 rounded-lg text-sm font-medium transition ${formData.status === 'registered' ? 'bg-white text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             ลงทะเบียนล่วงหน้า
           </button>
        </div>

        {formData.status === 'completed' && (
          <>
            {/* File Upload Area */}
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors relative group">
              <input 
                type="file" 
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center gap-2">
                  {isScanning ? (
                    <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
                  ) : file ? (
                    <CheckCircle className="w-10 h-10 text-green-500" />
                  ) : (
                    <Upload className="w-10 h-10 text-slate-400 group-hover:text-primary-500 transition-colors" />
                  )}
                  
                  <div className="text-sm text-slate-600 font-medium">
                    {isScanning ? "กำลังวิเคราะห์เกียรติบัตร..." : file ? file.name : "คลิกเพื่ออัปโหลดเกียรติบัตร (รูปภาพ/PDF)"}
                  </div>
                  {!file && <div className="text-xs text-slate-400">รองรับการกรอกอัตโนมัติด้วย AI สำหรับไฟล์รูปภาพ</div>}
              </div>
            </div>

            {scanError && (
              <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-3 rounded-lg">
                <AlertCircle className="w-4 h-4" />
                {scanError}
              </div>
            )}
          </>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">ชื่อหลักสูตร/การอบรม</label>
            <input
              required
              type="text"
              value={formData.title || ''}
              onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
              placeholder="เช่น การจัดการเรียนรู้เชิงรุก"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">หน่วยงานที่จัด</label>
            <input
              required
              type="text"
              value={formData.organizer || ''}
              onChange={e => setFormData({...formData, organizer: e.target.value})}
              className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
              placeholder="เช่น กระทรวงศึกษาธิการ"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">วันที่</label>
            <input
              required
              type="date"
              value={formData.date || ''}
              onChange={e => setFormData({...formData, date: e.target.value})}
              className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
            />
          </div>

           <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">จำนวนชั่วโมง</label>
            <input
              required
              type="number"
              min="0.5"
              step="0.5"
              value={formData.hours || ''}
              onChange={e => setFormData({...formData, hours: parseFloat(e.target.value)})}
              className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">ประเภท</label>
            <select
              value={formData.type}
              onChange={e => setFormData({...formData, type: e.target.value as TrainingType})}
              className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition bg-white"
            >
              {Object.values(TrainingType).map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">
             {formData.status === 'completed' ? 'สรุปความรู้ที่ได้รับ / สิ่งที่ได้เรียนรู้' : 'รายละเอียด / สิ่งที่คาดหวัง'}
          </label>
          <textarea
            rows={4}
            value={formData.summary || ''}
            onChange={e => setFormData({...formData, summary: e.target.value})}
            className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition"
            placeholder={formData.status === 'completed' ? "คุณได้เรียนรู้อะไรจากการอบรมครั้งนี้..." : "รายละเอียดเพิ่มเติมเกี่ยวกับการอบรมนี้..."}
          />
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 shadow-md hover:shadow-lg transition flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            {formData.status === 'completed' ? 'บันทึกประวัติ' : 'ลงทะเบียนล่วงหน้า'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TrainingLog;
