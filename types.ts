
export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  TRAINING_LOG = 'TRAINING_LOG',
  DOCUMENTS = 'DOCUMENTS',
  CALENDAR = 'CALENDAR',
  COURSE_SEARCH = 'COURSE_SEARCH',
  PROFILE = 'PROFILE',
  PUBLIC_PORTFOLIO = 'PUBLIC_PORTFOLIO',
}

export interface User {
  id: string;
  username: string; // Keep for compatibility but not used for login
  email: string; 
  password?: string; // Not used anymore but kept for type compatibility
  name: string;
  role: string;
  school: string;
  avatarUrl: string;
}

export interface TrainingRecord {
  id: string;
  title: string;
  organizer: string;
  date: string;
  hours: number;
  type: TrainingType;
  summary: string;
  certificateUrl?: string; 
  status?: 'completed' | 'registered'; // New field
}

export enum TrainingType {
  ACADEMIC = 'วิชาการ',
  TECHNOLOGY = 'เทคโนโลยี',
  ETHICS = 'คุณธรรม/จริยธรรม',
  PEDAGOGY = 'การสอน/ครุศาสตร์',
  OTHER = 'ทั่วไป',
}

export interface ChartData {
  name: string;
  value: number;
  fill: string;
}

export interface UserProfile extends Omit<User, 'password' | 'id' | 'email'> {}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  date: string;
  isRead: boolean;
}
