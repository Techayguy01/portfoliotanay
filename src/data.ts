import { Project, Skill } from './types';

export interface Experience {
  role: string;
  company: string;
  location: string;
  period: string;
  points: string[];
}

export interface Education {
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface Activity {
  title: string;
  role: string;
  period: string;
}

export const aboutMeData = {
  name: "Tanay Bhadade",
  role: "AI Engineer",
  notes: "Artificial Intelligence student passionate about Computer Vision and image processing with hands-on experience in OpenCV, Deep Learning, and Python-based AI applications. Skilled in building real-time vision systems, image analysis pipelines, and AI-powered solutions using Python, TensorFlow, and PyTorch.",
  company: "Aarkay Techno Consultants",
  location: "Nagpur, Maharashtra, India",
  email: "tanayb201@gmail.com",
  githubUrl: "https://github.com/TanayBhadade",
  linkedinUrl: "https://linkedin.com/in/tanaybhadade",
  avatarUrl: "https://avatars.githubusercontent.com/Techayguy01"
};

export const projectsData: Project[] = [
  {
    id: "proj-1",
    title: "CardioLung: AI-Driven Heart and Lung Analysis",
    sender: "CardioLung-System",
    date: "30 May 2026",
    content: "A multimodal diagnostic system achieving 92.15% cardiac and 90.5% pulmonary classification accuracy. Features an advanced audio preprocessing pipeline that converts heart and lung sounds into high-fidelity Mel Spectrograms for deep learning model predictions.",
    techStack: ["Python", "TensorFlow", "Keras", "Librosa", "Audio DSP"],
    demoUrl: "https://github.com/TanayBhadade",
    githubUrl: "https://github.com/TanayBhadade"
  },
  {
    id: "proj-2",
    title: "Real-Time Fake News Detection",
    sender: "Verification-Bot",
    date: "14 Jun 2026",
    content: "Developed a hybrid BERT-CNN fake news detection system achieving 96.2% accuracy and 94.9% F1-score. Features a real-time AI verification pipeline powered by Gemini API, complete with local explainability overlays utilizing LIME and SHAP algorithms.",
    techStack: ["Python", "PyTorch", "BERT", "Gemini API", "Streamlit", "LIME/SHAP"],
    demoUrl: "https://github.com/TanayBhadade",
    githubUrl: "https://github.com/TanayBhadade"
  },
  {
    id: "proj-3",
    title: "AI Sales Intelligence Platform",
    sender: "SalesIntelligence",
    date: "02 Jul 2026",
    content: "An AI-powered sales automation platform built for personalized outbound campaign generation and real-time business intelligence extraction. Orchestrates high-concurrency FastAPI workflows, LLM classification models, and web scraper pipelines.",
    techStack: ["Python", "FastAPI", "React", "Llama 3", "Playwright", "Web Scraping"],
    demoUrl: "https://github.com/TanayBhadade",
    githubUrl: "https://github.com/TanayBhadade"
  }
];

export const skillsData: Skill[] = [
  // Computer Vision
  { name: "OpenCV", level: 5, category: "Backend" },
  { name: "Image Processing", level: 5, category: "Backend" },
  { name: "Object Detection", level: 5, category: "Backend" },
  { name: "Feature Extraction", level: 4, category: "Backend" },
  // Deep Learning & Libraries
  { name: "PyTorch & CNNs", level: 5, category: "Backend" },
  { name: "TensorFlow & Keras", level: 5, category: "Backend" },
  { name: "FastAPI", level: 5, category: "Backend" },
  { name: "Python", level: 5, category: "Backend" },
  // Frontend/Tools
  { name: "React", level: 4, category: "Frontend" },
  { name: "JavaScript", level: 4, category: "Frontend" },
  { name: "SQL", level: 4, category: "Backend" },
  { name: "NumPy & Pandas", level: 5, category: "Tools" },
  { name: "Langchain", level: 4, category: "Tools" },
  { name: "Streamlit", level: 5, category: "Tools" },
  { name: "AWS", level: 4, category: "Tools" },
  { name: "Git", level: 5, category: "Tools" }
];

export const experienceData: Experience[] = [
  {
    role: "Artificial Intelligence Intern",
    company: "Aarkay Techno Consultants Pvt Ltd",
    location: "Nagpur, Maharashtra",
    period: "May 2026 – July 2026",
    points: [
      "Developed AI workflow components for an LLM-powered hotel receptionist system using FastAPI and Groq (Llama 3).",
      "Integrated OCR-based ID scanning and multilingual conversational pipelines for automated guest check-in.",
      "Contributed to backend API integration and real-time AI interaction workflows."
    ]
  },
  {
    role: "Data Analyst Intern",
    company: "Codons Technology",
    location: "Nagpur, Maharashtra",
    period: "Oct 2023 – Apr 2024",
    points: [
      "Built automated data collection pipelines using Python to extract and process 1000+ market intelligence reviews from Glassdoor.",
      "Cleaned, structured, and analyzed unstructured textual data using Pandas to generate actionable business insights.",
      "Performed sentiment analysis and visualized salary and employee feedback trends to support competitive market research."
    ]
  }
];

export const educationData: Education[] = [
  {
    degree: "B.Tech in Artificial Intelligence",
    institution: "St. Vincent Pallotti College of Engineering & Technology, Nagpur",
    period: "Graduated: 30 May 2026",
    details: "CGPA: 8.30"
  },
  {
    degree: "Higher Secondary Certificate (PCM)",
    institution: "Macro Vision Academy, Burhanpur",
    period: "Aug 2020 – July 2021",
    details: "Percentage: 82%"
  },
  {
    degree: "Secondary School Certificate",
    institution: "Vivek Mandir C.B.S.E School, Gondia",
    period: "Sep 2019",
    details: "Percentage: 84%"
  }
];

export const activitiesData: Activity[] = [
  {
    title: "AIDCON",
    role: "Research Paper Presenter",
    period: "2025"
  },
  {
    title: "Departmental AI Symposium",
    role: "Lead Organizer",
    period: "2023-2024"
  },
  {
    title: "Anandwan (Baba Amte’s Ashram)",
    role: "Field Researcher",
    period: "2024-2025"
  }
];
