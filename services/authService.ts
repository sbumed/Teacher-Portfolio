

import { User } from '../types';

const USER_PROFILE_KEY = 'teacher_portfolio_profile';
const USERS_DB_KEY = 'teacher_portfolio_users_db';

// Initial Mock Users for the "Cloud" Database
const DEFAULT_USERS: User[] = [
  {
    id: '1', // Matches the mock data in dataService
    username: 'teacher', // default login
    email: 'teacher@school.ac.th',
    password: 'password',
    name: "คุณครูสมศรี ใจดี",
    role: "ครูชำนาญการพิเศษ (วิทยาศาสตร์)",
    school: "โรงเรียนคลองกระทุ่มราษฎร์อุทิศ",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
  },
  {
    id: '2', // Arissa
    username: 'arissa',
    email: 'arissa@school.ac.th',
    password: '1234', // Updated password
    name: "ครูอริศษา มารดารัตน์",
    role: "ครูชำนาญการ (ภาษาอังกฤษ)",
    school: "โรงเรียนคลองกระทุ่มราษฎร์อุทิศ",
    avatarUrl: "https://i.postimg.cc/NMP8b1ZH/41009.jpg" // Updated Avatar
  },
  {
    id: 'admin',
    username: 'admin',
    email: 'admin@school.ac.th',
    password: 'admin',
    name: "ผู้ดูแลระบบ",
    role: "ผู้ดูแลระบบ",
    school: "สำนักงานเขตพื้นที่การศึกษา",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Admin"
  }
];

const getUsersFromDB = (): User[] => {
  const stored = localStorage.getItem(USERS_DB_KEY);
  let users: User[] = stored ? JSON.parse(stored) : [];
  
  let hasChanges = false;
  
  // 1. Check for missing default users
  DEFAULT_USERS.forEach(defUser => {
    const existingIndex = users.findIndex(u => u.id === defUser.id);
    if (existingIndex === -1) {
      // Add if missing
      users.push(defUser);
      hasChanges = true;
    } else {
      // 2. FORCE UPDATE Arissa's Avatar (id: 2) if it doesn't match the new requirement
      // This ensures the user sees the new image even if they have old data in local storage
      if (defUser.id === '2' && users[existingIndex].avatarUrl !== defUser.avatarUrl) {
        users[existingIndex].avatarUrl = defUser.avatarUrl;
        hasChanges = true;
        
        // Also update the currently logged-in user session if it matches
        const currentUserStr = localStorage.getItem(USER_PROFILE_KEY);
        if (currentUserStr) {
          const currentUser = JSON.parse(currentUserStr);
          if (currentUser.id === '2') {
             currentUser.avatarUrl = defUser.avatarUrl;
             localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(currentUser));
          }
        }
      }
    }
  });
  
  if (users.length === 0) {
    users = [...DEFAULT_USERS];
    hasChanges = true;
  }

  if (hasChanges) {
    localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
  }

  return users;
};

export const authService = {
  // Get the current local user, returns null if not logged in
  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(USER_PROFILE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return null;
  },

  // Get all users (Admin function)
  getUsers: (): User[] => {
    return getUsersFromDB();
  },

  // Authenticate user
  login: async (username: string, password: string): Promise<User> => {
    return new Promise((resolve, reject) => {
      // Ensure DB exists and is synced
      getUsersFromDB(); 
      
      // Simulate API delay
      setTimeout(() => {
        const users = getUsersFromDB();
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
          localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
          resolve(user);
        } else {
          reject(new Error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"));
        }
      }, 500);
    });
  },

  // Register new user
  register: async (userData: Omit<User, 'id' | 'avatarUrl'>): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = getUsersFromDB();
        
        if (users.some(u => u.username === userData.username)) {
          reject(new Error("ชื่อผู้ใช้นี้ถูกใช้งานแล้ว"));
          return;
        }

        const newUser: User = {
          ...userData,
          id: Date.now().toString(),
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.username}`
        };

        users.push(newUser);
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
        localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(newUser));
        
        resolve(newUser);
      }, 500);
    });
  },

  // Update user profile information
  updateUser: (updatedUser: User): void => {
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updatedUser));
    
    // Also update in DB
    const users = getUsersFromDB();
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
      localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
    }
  },
  
  logout: () => {
    localStorage.removeItem(USER_PROFILE_KEY);
  }
};
