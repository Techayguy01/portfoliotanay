export type PhoneMenuId = 'home' | 'about' | 'projects' | 'skills' | 'contact';

export interface ProjectLink {
  label: string;
  url?: string;
  type: 'source' | 'demo' | 'profile';
  status: 'available' | 'planned';
}

export interface Project {
  id: string;
  title: string;
  sender: string;
  date: string;
  content: string;
  techStack: string[];
  links?: ProjectLink[];
  demoUrl?: string;
  githubUrl?: string;
}

export interface Skill {
  name: string;
  level: number; // 1 to 5 (for signal bars display!)
  category: 'Frontend' | 'Backend' | 'Tools' | 'Soft Skills';
}

export interface ContactMessage {
  sender: string;
  body: string;
}
