export interface Skill {
  name: string;
  category: "Technical" | "Soft" | "Tool";
  level: number; // 0-100
}

export interface AnalysisResult {
  matchScore: number;
  confidenceScore: number;
  atsScore: number;
  technicalScore: number;
  projectScore: number;
  keywordScore: number;
  detectedSkills: Skill[];
  softSkills: string[];
  strengths: string[];
  weaknesses: string[];
  missingSkills: string[];
  detailedGaps?: { skill: string; gapType: string; impact: "High" | "Medium" | "Low"; description: string }[];
  recruiterImpression: string;
  improvementSuggestions: string[];
  careerForecast: string[];
  industryBenchmark: string; // e.g. "Top 15%"
  topCertifications: string[];
  profileImage?: string;
}

export interface RoadmapPhase {
  title: string;
  technologies: string[];
  certifications: string[];
  duration: string;
  projects: string[];
  preparation: string[];
  challenges: string[];
  courses: { title: string; provider: string; link: string }[];
}

export interface Roadmap {
  phases: RoadmapPhase[];
}

export interface InterviewQuestion {
  question: string;
  type: string; // "Technical" | "HR" | "Behavioral" | "System Design" | "Case Study" etc.
  suggestedPoints: string[];
  platform?: string; // e.g. "LeetCode", "System Design", "Glassdoor"
  difficulty?: "Easy" | "Medium" | "Hard";
  link?: string;
}

export interface IndustryInsight {
  trendingTech: string[];
  emergingSkills: string[];
  marketDemand: string;
  futureTrends: string[];
  salaryRange: string;
  averageSalary: string;
  demandLevel: string;
  demandIndex: number; // 0-100
  hiringCompanies: string[];
}

export type TargetRole = 
  | "Frontend Developer"
  | "Backend Developer"
  | "Full Stack Developer"
  | "Mobile App Developer"
  | "DevOps Engineer"
  | "Cloud Architect"
  | "Cybersecurity Specialist"
  | "Data Scientist"
  | "Data Analyst"
  | "ML Engineer"
  | "AI Engineer"
  | "Business Intelligence Analyst"
  | "UI/UX Designer"
  | "Product Manager"
  | "Project Manager"
  | "Human Resources Specialist"
  | "Digital Marketing Specialist"
  | "Sales Representative"
  | "Financial Analyst"
  | "Business Analyst"
  | "Operations Manager"
  | "Embedded Systems Engineer"
  | "QA Engineer"
  | "Site Reliability Engineer"
  | "Data Engineer"
  | "NLP Scientist"
  | "Computer Vision Engineer"
  | "Design Lead"
  | "Product Designer"
  | "Engineering Manager"
  | "Tech Lead"
  | "CTO"
  | "Blockchain Developer"
  | "Content Strategist"
  | "SEO Specialist"
  | "Customer Success Manager"
  | "Solution Architect"
  | "Security Auditor"
  | "Cloud Security Engineer"
  | "AI Ethics Lead"
  | "Bioinformatics Scientist"
  | "Robotics Engineer";
