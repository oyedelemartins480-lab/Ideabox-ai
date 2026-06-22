export interface User {
  id: string;
  username: string;
  email: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface Milestone {
  title: string;
  timeframe: string;
  tasks: string[];
}

export interface Roadmap {
  summary: string;
  milestones: Milestone[];
}

export interface Idea {
  id: string;
  userId: string;
  text: string; // The original dumped idea text
  title: string; // Auto-extracted short title (e.g., first few words)
  createdAt: string;
  status: 'draft' | 'refined';
  messages: Message[];
  roadmap?: Roadmap;
}
