
import React, { useState } from 'react';
import { Search, ExternalLink, BookOpen, MapPin } from 'lucide-react';
import { searchCourses } from '../services/geminiService';

const CourseSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{text: string, chunks: any[]} | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      const data = await searchCourses(query);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800 mb-2 flex items-center gap-2">
          <BookOpen className="text-primary-500" />
          ค้นหาหลักสูตร
        </h2>
        <p className="text-slate-500 mb-6">ใช้ AI เพื่อค้นหาหลักสูตรและโอกาสในการพัฒนาวิชาชีพครูล่าสุด</p>

        <form onSubmit={handleSearch} className="relative max-w-2xl">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="เช่น 'อบรม Active learning 2568', 'คอร์ส Python สำหรับครูออนไลน์'"
            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition text-lg text-slate-900 placeholder-slate-400"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-6 h-6" />
          <button
            type="submit"
            disabled={isLoading}
            className="absolute right-2 top-2 bottom-2 bg-primary-600 text-white px-6 rounded-lg font-medium hover:bg-primary-700 transition disabled:opacity-70"
          >
            {isLoading ? 'กำลังค้นหา...' : 'ค้นหา'}
          </button>
        </form>
      </div>

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Summary Card */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-lg mb-4 text-slate-800">บทสรุปจาก AI</h3>
            <div className="prose prose-slate prose-sm max-w-none text-slate-600 leading-relaxed">
              <p>{results.text}</p>
            </div>
          </div>

          {/* Sources / Links Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
             <h3 className="font-semibold text-lg mb-4 text-slate-800">แหล่งที่มาและลิงก์</h3>
             <div className="space-y-3">
                {results.chunks.map((chunk, idx) => {
                  const web = chunk.web;
                  if (!web) return null;
                  return (
                    <a 
                      key={idx}
                      href={web.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3 rounded-xl border border-slate-100 hover:border-primary-200 hover:bg-primary-50 transition group"
                    >
                      <div className="font-medium text-slate-800 text-sm mb-1 group-hover:text-primary-700 truncate">
                        {web.title}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" />
                        {new URL(web.uri).hostname}
                      </div>
                    </a>
                  )
                })}
                {results.chunks.length === 0 && (
                  <p className="text-sm text-slate-400 italic">ไม่พบลิงก์ที่เกี่ยวข้อง</p>
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseSearch;
