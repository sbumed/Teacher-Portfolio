
import { TrainingRecord, TrainingType } from '../types';

const DATA_KEY_PREFIX = 'teacher_portfolio_data_';
const USERS_DB_KEY = 'teacher_portfolio_users_db';
const USER_PROFILE_KEY = 'teacher_portfolio_profile';

// 1. MOCK CLOUD DATABASE
// This acts as a server-side database. In a real app, this would be in MongoDB/Postgres.
// These records will "follow" the user to any device they log in to (as initial state).
const CLOUD_DATABASE: Record<string, TrainingRecord[]> = {
  '1': [ // SomSri Data
    { id: '1', title: 'การสอน STEM ขั้นสูงและการประยุกต์ใช้', organizer: 'สสวท.', date: '2024-01-15', hours: 6, type: TrainingType.ACADEMIC, summary: 'เรียนรู้เทคนิค Project-based Learning ใหม่ๆ', status: 'completed' },
    { id: '2', title: 'เครื่องมือดิจิทัลในห้องเรียนยุคใหม่', organizer: 'สำนักงานนวัตกรรม', date: '2024-02-10', hours: 4, type: TrainingType.TECHNOLOGY, summary: 'การใช้งาน Gemini และ AI เบื้องต้นเพื่อการศึกษา', status: 'completed' },
    { id: '3', title: 'จรรยาบรรณวิชาชีพครู', organizer: 'คุรุสภา', date: '2024-03-05', hours: 3, type: TrainingType.ETHICS, summary: 'กรณีศึกษาเกี่ยวกับความซื่อสัตย์และจิตวิญญาณความเป็นครู', status: 'completed' },
    { id: '4', title: 'จิตวิทยาและการศึกษาพิเศษ', organizer: 'กระทรวงศึกษาธิการ', date: '2024-04-20', hours: 12, type: TrainingType.PEDAGOGY, summary: 'กลยุทธ์สำหรับห้องเรียนที่หลากหลาย (Inclusive Education)', status: 'completed' },
    { id: '5', title: 'อบรมเชิงปฏิบัติการ AI for Teachers', organizer: 'Google Education', date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], hours: 6, type: TrainingType.TECHNOLOGY, summary: 'รอเข้าร่วม', status: 'registered' },
    { id: '6', title: 'เทคนิคการสอนภาษาอังกฤษ', organizer: 'British Council', date: new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0], hours: 6, type: TrainingType.ACADEMIC, summary: 'รอเข้าร่วม', status: 'registered' },
  ],
  '2': [ // Arissa Data
    { id: '201', title: 'การสอนภาษาอังกฤษเพื่อการสื่อสาร (CLT)', organizer: 'British Council', date: '2024-01-20', hours: 6, type: TrainingType.ACADEMIC, summary: 'เทคนิคการสอนเน้นผู้เรียนเป็นสำคัญ', status: 'completed' },
    { id: '202', title: 'การผลิตสื่อการสอน Multimedia', organizer: 'สพฐ.', date: '2024-02-15', hours: 12, type: TrainingType.TECHNOLOGY, summary: 'การใช้ Canva และ AI เบื้องต้น', status: 'completed' },
    { id: '203', title: 'จิตวิทยาวัยรุ่นและการให้คำปรึกษา', organizer: 'กรมสุขภาพจิต', date: '2024-03-10', hours: 6, type: TrainingType.ETHICS, summary: 'การดูแลนักเรียนที่มีภาวะเครียด', status: 'completed' },
  ]
};

export const dataService = {
  // Get data with "Cloud" fallback
  getTrainings: (userId: string): TrainingRecord[] => {
    const storageKey = `${DATA_KEY_PREFIX}${userId}`;
    
    // 1. Try to get latest local changes (Local Cache)
    const localData = localStorage.getItem(storageKey);
    
    if (localData) {
      return JSON.parse(localData);
    }

    // 2. If no local data (New Device), fetch from "Cloud Database"
    // In a real app, this would be await api.get(`/trainings/${userId}`)
    const cloudData = CLOUD_DATABASE[userId];
    if (cloudData) {
      // Sync Cloud -> Local
      localStorage.setItem(storageKey, JSON.stringify(cloudData));
      return [...cloudData];
    }

    // 3. If new user and no cloud data, return empty
    return [];
  },

  saveTrainings: (userId: string, records: TrainingRecord[]): void => {
    const storageKey = `${DATA_KEY_PREFIX}${userId}`;
    
    // 1. Save to Local Storage (Immediate UI update)
    localStorage.setItem(storageKey, JSON.stringify(records));

    // 2. In a real app, we would also sync to Cloud here
    // api.post(`/trainings/${userId}`, records);
    console.log(`[Mock Cloud Sync] Saved ${records.length} records for user ${userId}`);
  },

  // Helper to clear data (for testing)
  clearLocalData: (userId: string) => {
    const storageKey = `${DATA_KEY_PREFIX}${userId}`;
    localStorage.removeItem(storageKey);
  },

  // NEW: Export all data for a user to JSON string
  exportUserData: (userId: string): string => {
    const trainingKey = `${DATA_KEY_PREFIX}${userId}`;
    const trainings = localStorage.getItem(trainingKey);
    
    // Get user details from DB
    const usersDb = localStorage.getItem(USERS_DB_KEY);
    let userProfile = null;
    if (usersDb) {
        const users = JSON.parse(usersDb);
        userProfile = users.find((u: any) => u.id === userId);
    }
    
    // Fallback to current session if not in DB (edge case)
    if (!userProfile) {
        const session = localStorage.getItem(USER_PROFILE_KEY);
        if (session) {
            const u = JSON.parse(session);
            if (u.id === userId) userProfile = u;
        }
    }

    const exportData = {
      version: 1,
      timestamp: new Date().toISOString(),
      user: userProfile,
      trainings: trainings ? JSON.parse(trainings) : []
    };

    return JSON.stringify(exportData, null, 2);
  },

  // NEW: Import data from JSON string
  importUserData: (jsonString: string): boolean => {
    try {
        const data = JSON.parse(jsonString);
        if (!data.user || !data.trainings) return false;

        const userId = data.user.id;

        // 1. Restore Trainings
        const trainingKey = `${DATA_KEY_PREFIX}${userId}`;
        localStorage.setItem(trainingKey, JSON.stringify(data.trainings));

        // 2. Restore User Profile in DB
        const usersDbStr = localStorage.getItem(USERS_DB_KEY);
        let users = usersDbStr ? JSON.parse(usersDbStr) : [];
        
        const existingIndex = users.findIndex((u: any) => u.id === userId);
        if (existingIndex >= 0) {
            users[existingIndex] = data.user;
        } else {
            users.push(data.user);
        }
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));

        // 3. Update current session if matching
        const currentSessionStr = localStorage.getItem(USER_PROFILE_KEY);
        if (currentSessionStr) {
            const currentSession = JSON.parse(currentSessionStr);
            if (currentSession.id === userId) {
                localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(data.user));
            }
        }

        return true;
    } catch (e) {
        console.error("Import failed", e);
        return false;
    }
  }
};
