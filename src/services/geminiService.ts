import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Roadmap, InterviewQuestion, IndustryInsight, TargetRole } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL_NAME = "gemini-3-flash-preview";

export async function analyzeResume(resumeText: string, targetRole: TargetRole): Promise<AnalysisResult> {
  const prompt = `Analyze the following resume text for the role of ${targetRole}. 
  Provide a detailed skill analysis, scores, and career forecast. 
  
  CRITICAL: Categorize each detected skill into exactly one of these categories: 
  - "Technical": Core hard skills, languages, frameworks, and technical domains.
  - "Soft": Interpersonal, leadership, and behavioral skills.
  - "Tool": Software, platforms, and specific workspace tools.

  Resume Text:
  ${resumeText}`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchScore: { type: Type.NUMBER },
          confidenceScore: { type: Type.NUMBER },
          atsScore: { type: Type.NUMBER },
          technicalScore: { type: Type.NUMBER },
          projectScore: { type: Type.NUMBER },
          keywordScore: { type: Type.NUMBER },
          detectedSkills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                level: { type: Type.NUMBER }
              },
              required: ["name", "category", "level"]
            }
          },
          softSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          recruiterImpression: { type: Type.STRING },
          improvementSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          careerForecast: { type: Type.ARRAY, items: { type: Type.STRING } },
          industryBenchmark: { type: Type.STRING }
        },
        required: [
          "matchScore", "confidenceScore", "atsScore", "technicalScore", 
          "projectScore", "keywordScore", "detectedSkills", "softSkills",
          "strengths", "weaknesses", "missingSkills", "recruiterImpression", 
          "improvementSuggestions", "careerForecast", "industryBenchmark"
        ]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function generateRoadmap(targetRole: TargetRole, missingSkills: string[]): Promise<Roadmap> {
  const prompt = `Generate a 3-phase personalized learning roadmap for a person aiming to become a ${targetRole}. 
  Focus on bridging these missing skills: ${missingSkills.join(", ")}. 
  For each phase, provide 2 high-quality online courses (Coursera, Udemy, or edX) with placeholder links.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          phases: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
                duration: { type: Type.STRING },
                projects: { type: Type.ARRAY, items: { type: Type.STRING } },
                courses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      provider: { type: Type.STRING },
                      link: { type: Type.STRING }
                    },
                    required: ["title", "provider", "link"]
                  }
                }
              },
              required: ["title", "technologies", "certifications", "duration", "projects", "courses"]
            }
          }
        },
        required: ["phases"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function generateInterviewPrep(targetRole: TargetRole): Promise<InterviewQuestion[]> {
  const prompt = `Generate 6 high-quality interview questions for a ${targetRole} candidate. 
  3 Technical Questions: Focus on core algorithms (LeetCode style), system design patterns (SystemDesign.in), or deep domain-specific concepts (e.g., low-level OS for embedded, SQL performance for backend). 
  3 Behavioral Questions: Focus on leadership, conflict resolution, and impact-driven scenarios.
  
  For technical questions, the 'platform' field must specify a real platform like "LeetCode", "HackerRank", "GeeksforGeeks", or "System Design".
  Provide a direct URL to the problem or a highly relevant preparation guide in the 'link' field.
  Include the difficulty level (Easy, Medium, Hard).
  Be extremely specific. For LeetCode questions, use the actual problem name if possible (e.g., 'LRU Cache' or 'Longest Palindromic Substring').`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            type: { type: Type.STRING },
            suggestedPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            platform: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            link: { type: Type.STRING }
          },
          required: ["question", "type", "suggestedPoints", "platform", "difficulty", "link"]
        }
      }
    }
  });

  return JSON.parse(response.text);
}

export async function getIndustryInsights(targetRole: TargetRole): Promise<IndustryInsight> {
  const prompt = `Provide industry insights for the ${targetRole} market in 2024-2025. 
  Include the average annual salary (in USD), a demand index from 0-100, and current hiring trends.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          trendingTech: { type: Type.ARRAY, items: { type: Type.STRING } },
          emergingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          marketDemand: { type: Type.STRING },
          futureTrends: { type: Type.ARRAY, items: { type: Type.STRING } },
          averageSalary: { type: Type.STRING },
          salaryRange: { type: Type.STRING },
          demandLevel: { type: Type.STRING },
          demandIndex: { type: Type.NUMBER },
          hiringCompanies: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["trendingTech", "emergingSkills", "marketDemand", "futureTrends", "averageSalary", "salaryRange", "demandLevel", "demandIndex", "hiringCompanies"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function chatAssistant(message: string, context?: any) {
  const chat = ai.chats.create({
    model: MODEL_NAME,
    config: {
      systemInstruction: `You are the AI Career Mentor, a specialized career engineering expert. 
      You help users with career guidance, resume suggestions, interview prep, and roadmap help.
      Keep responses professional, encouraging, and concise. 
      Context about the current user: ${JSON.stringify(context || {})}`
    }
  });

  const response = await chat.sendMessage({ message });
  return response.text;
}
