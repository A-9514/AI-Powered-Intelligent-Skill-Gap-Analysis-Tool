import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart3,
  BrainCircuit,
  FileText,
  LayoutDashboard,
  LineChart,
  MessageSquare,
  Rocket,
  Target,
  User,
  Moon,
  Sun,
  Search,
  ChevronRight,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  X,
  ArrowRight,
  Sparkles,
  Zap,
  Star,
} from "lucide-react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { cn } from "../lib/utils";
import { extractTextFromPDF } from "../services/pdfService";
import {
  analyzeResume,
  generateRoadmap,
  chatAssistant,
  generateInterviewPrep,
  getIndustryInsights,
} from "../services/geminiService";
import { AnalysisResult, Roadmap, TargetRole, IndustryInsight } from "../types";
import { getDemoData } from "../services/demoData";
import ReactMarkdown from "react-markdown";

// View components will be integrated here or imported
// For simplicity in one turn, I'll keep major logic in Dashboard and split sub-views

interface DashboardProps {
  onBack: () => void;
}

export default function Dashboard({ onBack }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "roadmap" | "interview" | "insights"
  >("overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // App state
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null,
  );
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [interviewQuestions, setInterviewQuestions] = useState<any[] | null>(
    null,
  );
  const [industryInsights, setIndustryInsights] =
    useState<IndustryInsight | null>(null);
  const [targetRole, setTargetRole] = useState<TargetRole>(
    "Full Stack Developer",
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isActivated, setIsActivated] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isUsingSample, setIsUsingSample] = useState(false);

  // Demo mode values
  const demoData = React.useMemo(() => getDemoData(targetRole), [targetRole]);

  // Decide what data to display (real if available, otherwise demo)
  const displayAnalysis = analysisResult || demoData.analysis;
  const displayRoadmap = roadmap || demoData.roadmap;
  const displayInsights = industryInsights || demoData.insights;
  const displayInterview = interviewQuestions || demoData.interviewPrep;
  const isDemo = !analysisResult;

  // Chart Data preparation
  const chartData = React.useMemo(() => {
    if (!displayAnalysis) return { categories: [], technical: [] };

    // Category mapping for Radar - Simplified for UI
    const catTotals: Record<string, { sum: number; count: number }> = {};
    displayAnalysis.detectedSkills.forEach((s) => {
      // Use simpler display names
      let displayCategory: string = s.category;
      if (displayCategory === "Technical") displayCategory = "Core Tech";
      if (displayCategory === "Soft") displayCategory = "Soft Skills";
      if (displayCategory === "Tool") displayCategory = "Industry Tools";

      if (!catTotals[displayCategory])
        catTotals[displayCategory] = { sum: 0, count: 0 };
      catTotals[displayCategory].sum += s.level;
      catTotals[displayCategory].count += 1;
    });

    const categories = Object.entries(catTotals).map(
      ([name, { sum, count }]) => ({
        name,
        value: Math.round(sum / count),
        fullMark: 100,
      }),
    );

    // Technical skills for BarChart
    let technical = displayAnalysis.detectedSkills
      .filter((s) => s.category === "Technical")
      .slice(0, 10);
    
    // Fallback: If no "Technical" skills found, take any non-Soft skills
    if (technical.length === 0) {
      technical = displayAnalysis.detectedSkills
        .filter((s) => s.category !== "Soft")
        .slice(0, 10);
    }
    
    // Final fallback: just take the top 10 skills if still empty
    if (technical.length === 0) {
      technical = displayAnalysis.detectedSkills.slice(0, 10);
    }

    const technicalData = technical.map((s) => ({
      name: s.name,
      level: s.level,
    }));

    return { categories, technical: technicalData };
  }, [displayAnalysis]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setIsUsingSample(false);
      // Removed immediate processResume call to avoid double triggering
      console.log("File uploaded:", file.name);
    }
  };

  const handleSampleResume = () => {
    setUploadedFile({ name: "sample_resume_placeholder.pdf" } as File);
    setIsUsingSample(true);
    console.log("Sample resume selected");
  };

  const handleRunAnalysis = () => {
    if (!uploadedFile && !isUsingSample) {
      alert("Please upload a resume or use sample data first.");
      return;
    }

    if (isUsingSample) {
      setIsAnalyzing(true);
      setTimeout(() => {
        setIsActivated(true);
        setIsAnalyzing(false);
        setActiveTab("overview");
      }, 1500);
    } else if (uploadedFile) {
      processResume(uploadedFile);
    }
  };

  const processResume = async (file: File) => {
    try {
      setIsAnalyzing(true);
      setIsActivated(true);
      setActiveTab("overview");
      console.log("Starting resume processing...");

      const text = await extractTextFromPDF(file);
      console.log("PDF text extracted, length:", text.length);

      if (!text || text.trim().length < 10) {
        throw new Error(
          "Could not extract meaningful text from the PDF. Please try another file.",
        );
      }

      // Run analysis tasks
      const [res, questions, insights] = await Promise.all([
        analyzeResume(text, targetRole),
        generateInterviewPrep(targetRole),
        getIndustryInsights(targetRole),
      ]);

      console.log("Analysis components received");
      setAnalysisResult(res);
      setInterviewQuestions(questions);
      setIndustryInsights(insights);

      // Re-generate roadmap with missing skills
      const finalRoadmap = await generateRoadmap(targetRole, res.missingSkills);
      setRoadmap(finalRoadmap);

      setIsAnalyzing(false);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Analysis failed. Please try again.",
      );
      setIsAnalyzing(false);
      setIsActivated(false); // Go back to landing if it fails
    }
  };

  const handleExport = () => {
    if (!displayAnalysis) return;
    const skillsCsv = displayAnalysis.detectedSkills
      .map((s) => `"${s.name}",${s.level}`)
      .join("\n");
    const strengths = displayAnalysis.strengths.join("|");
    const roadmapPhases =
      displayRoadmap?.phases
        .map((p) => `"${p.title}",${p.duration}`)
        .join("\n") || "";

    const content = `AI Powered Intelligent Skill Gap Analysis Report\nTarget Role,${targetRole}\n\nMETRICS\nMatch Score,${displayAnalysis.matchScore}%\nATS Score,${displayAnalysis.atsScore}%\nTechnical Score,${displayAnalysis.technicalScore}%\nProject Score,${displayAnalysis.projectScore}%\n\nDETECTED SKILLS\nSkill,Level\n${skillsCsv}\n\nSTRENGTHS\n${strengths}\n\nROADMAP PHASES\nPhase,Duration\n${roadmapPhases}`;

    const blob = new Blob([content], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${targetRole.replace(/\s+/g, "_")}_Career_Matrix.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const sidebarItems = [
    {
      id: "overview",
      icon: <LayoutDashboard className="w-5 h-5" />,
      label: "Dashboard",
    },
    { id: "roadmap", icon: <Rocket className="w-5 h-5" />, label: "Roadmap" },
    {
      id: "interview",
      icon: <Target className="w-5 h-5" />,
      label: "Interview Prep",
    },
    {
      id: "insights",
      icon: <LineChart className="w-5 h-5" />,
      label: "Insights",
    },
  ];

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col relative overflow-hidden transition-colors duration-300",
        isDarkMode
          ? "bg-slate-950 text-slate-200"
          : "bg-[#fffbf9] text-slate-800",
      )}
    >
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-peach-50/50 to-transparent pointer-events-none"></div>

      {/* Navbar */}
      <header
        className={cn(
          "h-16 border-b flex items-center justify-between px-8 sticky top-0 z-40 backdrop-blur-md",
          isDarkMode
            ? "bg-slate-950/80 border-white/10"
            : "bg-white/80 border-slate-100",
        )}
      >
        <button
          onClick={() => {
            onBack();
            setAnalysisResult(null);
            setRoadmap(null);
            setInterviewQuestions(null);
            setIndustryInsights(null);
            setUploadedFile(null);
            setIsUsingSample(false);
            setActiveTab("overview");
          }}
          className="flex items-center gap-3 hover:opacity-80 transition-all border-none bg-transparent cursor-pointer group"
        >
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl blur-[2px] opacity-20 group-hover:opacity-40 transition duration-500"></div>
            <div className="relative w-10 h-10 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-indigo-50/50 opacity-50" />
               <BrainCircuit className="w-6 h-6 text-purple-600 relative z-10" />
               <div className="absolute top-1 right-1">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
               </div>
            </div>
          </div>
          <div className="flex flex-col text-left">
            <span className="text-sm font-black tracking-tighter text-slate-900 leading-none">AI POWERED INTELLIGENT</span>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.1em] leading-tight mt-0.5">
              Skill Gap Analysis Tool for Job Seekers
            </span>
          </div>
        </button>

        <div className="flex items-center gap-6">
          <div className="hidden lg:flex gap-6 text-sm font-medium text-slate-500">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={cn(
                  "transition-colors hover:text-purple-600 py-1",
                  activeTab === item.id &&
                    "text-purple-600 border-b-2 border-purple-600",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-500" />
              )}
            </button>
            <div className="w-8 h-8 rounded-full bg-peach-100 flex items-center justify-center text-xs font-bold text-peach-700">
              AH
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative z-10">
        {/* Main Content Dashboard Area */}
        <main className="flex-1 p-6 transition-all duration-300 max-w-6xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Activation / Header Card */}
                <div
                  className={cn(
                    "simple-card relative overflow-hidden transition-all duration-500",
                    !isActivated
                      ? "py-10 px-6 text-center bg-gradient-to-br from-white to-purple-50/50 border-purple-100"
                      : "flex flex-col sm:flex-row items-center justify-between gap-6",
                  )}
                >
                  {!isActivated && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-peach-500 to-indigo-500 opacity-50" />
                  )}

                  <div
                    className={cn(
                      "flex flex-col gap-1 w-full",
                      isActivated ? "sm:w-auto" : "max-w-md mx-auto mb-6",
                    )}
                  >
                    <label
                      className={cn(
                        "text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block",
                        !isActivated && "mb-4",
                      )}
                    >
                      {isActivated
                        ? "Target Career Path"
                        : "Experience Personalized Career Engineering"}
                    </label>
                    <div className="flex items-center gap-3">
                      {isActivated ? (
                        <div className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 shadow-sm flex items-center gap-2">
                          <Target className="w-4 h-4 text-purple-600" />
                          {targetRole}
                        </div>
                      ) : (
                        <h1 className="text-4xl font-black text-slate-900 leading-tight italic-serif">
                          Map Your Path to{" "}
                          <span className="text-purple-600">Excellence</span>
                        </h1>
                      )}
                    </div>

                    <div
                      className={cn(
                        "flex items-center gap-2 mt-2",
                        !isActivated ? "justify-center mt-6" : "",
                      )}
                    >
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold ring-1 ring-emerald-100">
                        High Market Demand
                      </span>
                      {isActivated && isDemo && (
                        <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-bold ring-1 ring-amber-100 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          Demo Mode
                        </span>
                      )}
                    </div>
                  </div>

                  {isActivated && (
                    <div className="w-full sm:w-auto">
                      <label
                        className={cn(
                          "relative group flex items-center justify-center gap-3 px-6 py-3 rounded-2xl transition-all cursor-pointer border-2 border-dashed",
                          isAnalyzing
                            ? "bg-slate-50 border-purple-200"
                            : "bg-purple-600 border-purple-600 hover:bg-purple-700",
                        )}
                      >
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={handleFileUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          disabled={isAnalyzing}
                        />
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
                            <span className="text-sm font-bold text-slate-500">
                              Processing...
                            </span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-5 h-5 text-white" />
                            <span className="text-sm font-bold text-white whitespace-nowrap">
                              Resume Upload
                            </span>
                          </>
                        )}
                      </label>
                      {isDemo && (
                        <p className="text-center mt-2 text-[10px] text-amber-600 font-bold uppercase tracking-widest">
                          Showing Demo Resume
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {!isActivated && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto items-start">
                    {/* Left Panel: Target Role Selection */}
                    <div className="simple-card p-10 bg-white/50 backdrop-blur-xl border-white/20 shadow-2xl space-y-8 h-full">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                            <Target className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                            Step 1: Role Alignment
                          </span>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">
                          Target Career Role
                        </h2>
                      </div>

                      <div className="relative">
                        <select
                          value={targetRole}
                          onChange={(e) =>
                            setTargetRole(e.target.value as TargetRole)
                          }
                          className="w-full bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 cursor-pointer transition-all appearance-none font-bold text-slate-900 shadow-sm pr-12"
                        >
                          <optgroup label="Engineering">
                            <option value="Frontend Developer">
                              Frontend Developer
                            </option>
                            <option value="Backend Developer">
                              Backend Developer
                            </option>
                            <option value="Full Stack Developer">
                              Full Stack Developer
                            </option>
                            <option value="Mobile App Developer">
                              Mobile App Developer
                            </option>
                            <option value="DevOps Engineer">
                              DevOps Engineer
                            </option>
                            <option value="Cloud Architect">
                              Cloud Architect
                            </option>
                            <option value="QA Engineer">QA Engineer</option>
                            <option value="Site Reliability Engineer">
                              Site Reliability Engineer
                            </option>
                            <option value="Cybersecurity Specialist">
                              Cybersecurity Specialist
                            </option>
                            <option value="Embedded Systems Engineer">
                              Embedded Systems Engineer
                            </option>
                            <option value="Blockchain Developer">
                              Blockchain Developer
                            </option>
                            <option value="Solution Architect">
                              Solution Architect
                            </option>
                            <option value="Security Auditor">
                              Security Auditor
                            </option>
                            <option value="Cloud Security Engineer">
                              Cloud Security Engineer
                            </option>
                          </optgroup>
                          <optgroup label="Management">
                            <option value="Tech Lead">Tech Lead</option>
                            <option value="Engineering Manager">
                              Engineering Manager
                            </option>
                            <option value="CTO">CTO</option>
                            <option value="Product Manager">
                              Product Manager
                            </option>
                            <option value="Project Manager">
                              Project Manager
                            </option>
                          </optgroup>
                          <optgroup label="Data & AI">
                            <option value="Data Scientist">
                              Data Scientist
                            </option>
                            <option value="Data Analyst">Data Analyst</option>
                            <option value="Data Engineer">Data Engineer</option>
                            <option value="ML Engineer">ML Engineer</option>
                            <option value="AI Engineer">AI Engineer</option>
                            <option value="NLP Scientist">NLP Scientist</option>
                            <option value="Computer Vision Engineer">
                              Computer Vision Engineer
                            </option>
                            <option value="Business Intelligence Analyst">
                              Business Intelligence Analyst
                            </option>
                            <option value="AI Ethics Lead">
                              AI Ethics Lead
                            </option>
                            <option value="Bioinformatics Scientist">
                              Bioinformatics Scientist
                            </option>
                            <option value="Robotics Engineer">
                              Robotics Engineer
                            </option>
                          </optgroup>
                          <optgroup label="Product & Design">
                            <option value="UI/UX Designer">
                              UI/UX Designer
                            </option>
                            <option value="Product Designer">
                              Product Designer
                            </option>
                            <option value="Design Lead">Design Lead</option>
                          </optgroup>
                          <optgroup label="Growth & Support">
                            <option value="Digital Marketing Specialist">
                              Digital Marketing Specialist
                            </option>
                            <option value="SEO Specialist">
                              SEO Specialist
                            </option>
                            <option value="Content Strategist">
                              Content Strategist
                            </option>
                            <option value="Customer Success Manager">
                              Customer Success Manager
                            </option>
                            <option value="Sales Representative">
                              Sales Representative
                            </option>
                          </optgroup>
                          <optgroup label="Business">
                            <option value="Business Analyst">
                              Business Analyst
                            </option>
                            <option value="Financial Analyst">
                              Financial Analyst
                            </option>
                            <option value="Operations Manager">
                              Operations Manager
                            </option>
                            <option value="Human Resources Specialist">
                              Human Resources Specialist
                            </option>
                          </optgroup>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                          <ChevronRight className="w-5 h-5 text-slate-400 rotate-90" />
                        </div>
                      </div>

                      <div className="p-6 bg-purple-50/50 rounded-3xl border border-purple-100 space-y-4">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-purple-600" />
                          <span className="text-[10px] font-bold text-purple-600 uppercase tracking-widest">
                            Market Tips
                          </span>
                        </div>
                        <ul className="space-y-3">
                          <li className="flex items-start gap-2 text-xs text-slate-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                            <span>Highlight core industry certifications.</span>
                          </li>
                          <li className="flex items-start gap-2 text-xs text-slate-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                            <span>Detail measurable impact and outcomes.</span>
                          </li>
                          <li className="flex items-start gap-2 text-xs text-slate-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                            <span>
                              Use tool-specific keywords for better matching.
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* Right Panel: Resume Upload/Demo */}
                    <div className="simple-card p-10 bg-white/50 backdrop-blur-xl border-white/20 shadow-2xl space-y-8 flex flex-col items-center">
                      <div className="w-full flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                          Resume / Skill Matrix
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={handleSampleResume}
                            className={cn(
                              "flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-colors",
                              isUsingSample
                                ? "bg-cyan-600 text-white border-cyan-600"
                                : "bg-cyan-50 text-cyan-600 border-cyan-100 hover:bg-cyan-100",
                            )}
                          >
                            <FileText className="w-3 h-3" />
                            Sample Resume
                          </button>
                          <label className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-bold border border-indigo-100 hover:bg-indigo-100 transition-colors cursor-pointer">
                            <Upload className="w-3 h-3" />
                            Upload PDF
                            <input
                              type="file"
                              accept=".pdf"
                              onChange={handleFileUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="w-full flex-1 min-h-[300px] border-2 border-dashed border-slate-200 rounded-3xl bg-white p-8 flex flex-col items-center justify-center">
                        {!uploadedFile && !isUsingSample ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                              <FileText className="w-8 h-8" />
                            </div>
                            <div className="space-y-1">
                              <p className="font-bold text-slate-800">
                                No Resume Selected
                              </p>
                              <p className="text-xs text-slate-500">
                                Upload your CV or try with sample data
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 w-full space-y-4 font-mono text-[10px] text-slate-500 leading-relaxed overflow-hidden py-4 border-b border-slate-50">
                            <div className="flex items-center justify-between mb-4">
                              <span className="text-[9px] font-black text-purple-600 uppercase tracking-widest bg-purple-50 px-2 py-1 rounded">
                                Profile Preview
                              </span>
                              {isUsingSample && (
                                <span className="text-[9px] font-bold text-slate-400 italic">
                                  Pre-validated {targetRole} sample
                                </span>
                              )}
                            </div>
                            <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                              {isUsingSample ? (
                                <div className="space-y-4">
                                  <div className="flex items-center gap-4 mb-2">
                                    <div className="relative">
                                      <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full blur-[2px] opacity-30"></div>
                                      <img 
                                        src={demoData.analysis.profileImage} 
                                        alt="Candidate" 
                                        className="relative w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                                      />
                                    </div>
                                    <div className="flex flex-col text-left">
                                      <span className="text-xs font-black text-slate-800 tracking-tight">DEMO_CANDIDATE_01</span>
                                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{targetRole} Expert</span>
                                    </div>
                                  </div>
                                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-inner relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-3 opacity-10">
                                      <Search className="w-8 h-8" />
                                    </div>
                                    <p className="text-slate-800 leading-[1.6] font-normal text-sm font-serif relative z-10 whitespace-pre-line tracking-tight">
                                      {demoData.analysis.sampleResume}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 px-2">
                                    <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                                    <span className="text-[9px] font-black text-purple-600 uppercase tracking-[0.2em]">
                                      Analysis Calibrated: {targetRole}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-2 text-slate-500">
                                  <p>
                                    Senior Technical Profile with 5+ years
                                    expertise in scalable systems.
                                  </p>
                                  <p>
                                    Primary focus on React, TypeScript, and
                                    distributed Node.js architectures.
                                  </p>
                                  <p>
                                    Implemented multiple high-availability
                                    database clusters and caching layers.
                                  </p>
                                  <p>
                                    Engineered complex API interfaces and
                                    achieved high automated test coverage.
                                  </p>
                                  <p>
                                    Proven track record in Docker orchestration
                                    and CI/CD pipeline optimization.
                                  </p>
                                  <p>
                                    Strategic leader experienced in driving
                                    technical excellence and architectural
                                    standards.
                                  </p>
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-4 mt-6 pt-4 border-t border-slate-50">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest truncate max-w-[150px]">
                                  {isUsingSample
                                    ? "SAMPLE_CORE_PROFILE.PDF"
                                    : uploadedFile?.name}
                                </span>
                              </div>
                              <button
                                onClick={() => {
                                  setUploadedFile(null);
                                  setIsUsingSample(false);
                                }}
                                className="text-[9px] font-black text-rose-500 uppercase tracking-widest hover:underline ml-auto"
                              >
                                Clear
                              </button>
                            </div>
                          </div>
                        )}

                        <button
                          onClick={handleRunAnalysis}
                          disabled={
                            isAnalyzing || (!uploadedFile && !isUsingSample)
                          }
                          className="w-full mt-6 py-5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-blue-500/20 disabled:grayscale disabled:opacity-50 disabled:scale-100"
                        >
                          {isAnalyzing ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <BrainCircuit className="w-5 h-5" />
                          )}
                          {isAnalyzing
                            ? "Processing Neuro-Sync..."
                            : "Predict Gap Analysis"}
                        </button>
                      </div>
                    </div>

                    {/* Sections removed as requested */}
                  </div>
                )}

                {isActivated && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-8 relative"
                  >
                    {/* Global Analysis Loader Overlay */}
                    {isAnalyzing && (
                      <div className="absolute inset-x-0 top-0 bottom-0 z-[60] bg-white/60 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center p-12 text-center pointer-events-auto">
                        <div className="w-24 h-24 bg-white rounded-3xl shadow-2xl flex items-center justify-center mb-8 relative">
                          <div className="absolute inset-0 bg-purple-100 rounded-3xl animate-ping opacity-20" />
                          <BrainCircuit className="w-12 h-12 text-purple-600 animate-pulse" />
                        </div>
                        <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter">
                          Neuro-Sync In Progress
                        </h2>
                        <p className="text-slate-500 max-w-sm font-medium">
                          Our proprietary engine is parsing your profile against
                          5,000+ industry data points to calibrate your
                          roadmap...
                        </p>
                        <div className="mt-8 flex gap-2">
                          <span className="w-2 h-2 bg-purple-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-2 h-2 bg-purple-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" />
                        </div>
                      </div>
                    )}

                    {/* Results Header */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white/50 backdrop-blur-xl p-4 rounded-3xl border border-white/20 shadow-xl">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => setIsActivated(false)}
                          className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-purple-100 hover:text-purple-600 transition-colors"
                          title="Back to Start"
                        >
                          <ChevronRight className="w-6 h-6 rotate-180" />
                        </button>
                        <div>
                          <h2 className="text-lg font-black text-slate-900 uppercase tracking-tighter">
                            Resume Analysis Blueprint
                          </h2>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                            Calibrating your professional profile
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setIsActivated(false)}
                          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-purple-700 transition-colors shadow-lg shadow-purple-500/20"
                        >
                          <Sparkles className="w-4 h-4" /> Predict Gap Analysis
                        </button>
                        <button
                          onClick={() => setIsActivated(false)}
                          className="flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors"
                        >
                          <X className="w-4 h-4" /> Exit Analysis
                        </button>
                        <button
                          onClick={handleExport}
                          className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-lg shadow-slate-950/20"
                        >
                          <Upload className="w-4 h-4 rotate-180" /> Export
                          Matrix
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                      {/* Left Side: Score Visualization */}
                      <div className="lg:col-span-5 space-y-8">
                        {/* RADAR CHART */}
                        <div className="simple-card p-0 flex flex-col items-center justify-center min-h-[400px] overflow-hidden">
                          <div className="relative w-full h-full p-8 flex flex-col items-center">
                            <div className="absolute top-10 flex flex-col items-center text-center">
                              <div className="w-20 h-20 rounded-full border-4 border-purple-600 flex items-center justify-center bg-white shadow-2xl">
                                <span className="text-2xl font-black text-slate-900">
                                  {displayAnalysis.matchScore}%
                                </span>
                              </div>
                              <span className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                Match Index
                              </span>
                            </div>

                            <div className="w-full h-84 mt-12 bg-transparent">
                              <ResponsiveContainer width="100%" height="100%">
                                <RadarChart
                                  cx="50%"
                                  cy="50%"
                                  outerRadius="80%"
                                  data={chartData.categories}
                                >
                                  <PolarGrid stroke="#e2e8f0" />
                                  <PolarAngleAxis
                                    dataKey="name"
                                    tick={{
                                      fill: "#64748b",
                                      fontSize: 10,
                                      fontWeight: 800,
                                    }}
                                  />
                                  <Radar
                                    name="Proficiency"
                                    dataKey="value"
                                    stroke="#9333ea"
                                    fill="#9333ea"
                                    fillOpacity={0.25}
                                  />
                                  <Tooltip
                                    contentStyle={{
                                      backgroundColor: "#1e293b",
                                      border: "none",
                                      borderRadius: "12px",
                                      color: "#fff",
                                      fontSize: "10px",
                                    }}
                                    itemStyle={{ color: "#fff" }}
                                  />
                                </RadarChart>
                              </ResponsiveContainer>
                            </div>

                            <div className="mt-4 px-6 py-2 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 rounded-full">
                              <span className="text-xs font-black text-purple-700 uppercase tracking-widest italic">
                                Elite Potential
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Detailed Metrics */}
                      <div className="lg:col-span-7 space-y-8">
                        {/* Summary Quote */}
                        <div className="simple-card p-6 bg-white/80 border-slate-100 shadow-sm relative overflow-hidden group">
                          <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                          <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                              <BarChart3 className="w-5 h-5" />
                            </div>
                            <div className="space-y-4 w-full">
                              <div className="flex items-center justify-between">
                                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                                  AI Insights & Summary
                                </h3>
                                <AlertCircle className="w-4 h-4 text-slate-300" />
                              </div>
                              <p className="text-slate-600 italic font-medium leading-relaxed font-serif text-sm">
                                "{displayAnalysis.recruiterImpression}"
                              </p>

                              <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-slate-50/50 rounded-xl space-y-1">
                                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                                    Career Tier
                                  </p>
                                  <p className="font-black text-slate-900 uppercase">
                                    Senior
                                  </p>
                                </div>
                                <div className="p-3 bg-slate-50/50 rounded-xl space-y-1">
                                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                                    Status
                                  </p>
                                  <p className="font-black text-emerald-500 uppercase">
                                    Ready
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Quality Scores */}
                        <div className="simple-card p-8 space-y-8">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600">
                                <BarChart3 className="w-5 h-5" />
                              </div>
                              <h3 className="font-bold text-slate-800 uppercase tracking-widest text-xs">
                                Resume Quality Score
                              </h3>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-2xl font-black text-purple-600">
                                {displayAnalysis.atsScore}/100
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                            {[
                              {
                                label: "ATS Compatibility",
                                score: displayAnalysis.atsScore,
                                color: "bg-emerald-500",
                              },
                              {
                                label: "Technical Skills",
                                score: displayAnalysis.technicalScore,
                                color: "bg-blue-500",
                              },
                              {
                                label: "Project Quality",
                                score: displayAnalysis.projectScore,
                                color: "bg-indigo-500",
                              },
                              {
                                label: "Keyword Strength",
                                score: displayAnalysis.keywordScore,
                                color: "bg-purple-500",
                              },
                            ].map((metric, i) => (
                              <div key={i} className="space-y-2">
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                                  <span className="text-slate-500">
                                    {metric.label}
                                  </span>
                                  <span className="text-slate-900">
                                    {metric.score}%
                                  </span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${metric.score}%` }}
                                    className={cn(
                                      "h-full rounded-full",
                                      metric.color,
                                    )}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Soft Skills */}
                        <div className="simple-card p-6 space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600">
                              <User className="w-4 h-4" />
                            </div>
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                              Biometric Soft-Skills
                            </h3>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {displayAnalysis.softSkills.map((skill, i) => (
                              <span
                                key={i}
                                className="px-4 py-2 bg-slate-100/50 text-slate-700 text-[10px] font-bold uppercase rounded-full border border-slate-200"
                              >
                                {skill}
                              </span>
                            ))}
                            <span className="px-4 py-2 bg-purple-100 text-purple-600 text-[10px] font-bold uppercase rounded-full border border-purple-200 ml-auto">
                              Leadership-Oriented & Precise Executor
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Skill Calibration Matrix Section */}
                    <div className="simple-card p-8 space-y-8">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600">
                            <Target className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-800 uppercase tracking-widest text-sm">
                              Skill Proficiency Matrix
                            </h3>
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                              Calculated technical depth across core
                              competencies
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-[8px] font-bold uppercase tracking-widest">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-purple-600" />
                            <span>Your Current Proficiency</span>
                          </div>
                        </div>
                      </div>

                      <div className="h-[400px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={chartData.technical}
                            layout="vertical"
                            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              horizontal={true}
                              vertical={false}
                              stroke="#f1f5f9"
                            />
                            <XAxis type="number" domain={[0, 100]} hide />
                            <YAxis
                              dataKey="name"
                              type="category"
                              tick={{
                                fill: "#64748b",
                                fontSize: 10,
                                fontWeight: 700,
                              }}
                              width={100}
                              axisLine={false}
                              tickLine={false}
                            />
                            <Tooltip
                              cursor={{ fill: "#f8fafc" }}
                              contentStyle={{
                                backgroundColor: "#1e293b",
                                border: "none",
                                borderRadius: "12px",
                                color: "#fff",
                                fontSize: "10px",
                              }}
                              itemStyle={{ color: "#fff" }}
                            />
                            <Bar
                              dataKey="level"
                              fill="#9333ea"
                              radius={[0, 8, 8, 0]}
                              barSize={24}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="flex justify-end pt-4">
                        <div className="px-6 py-2 bg-indigo-50 rounded-full border border-indigo-100 flex flex-col items-end">
                          <span className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">
                            Knowledge Match: {displayAnalysis.matchScore}%
                          </span>
                          <span className="text-[8px] text-indigo-400 font-bold uppercase tracking-tighter">
                            Profile Alignment vs Industry Expectations
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Validated Strengths & Priority Gaps */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                      <div className="md:col-span-8 simple-card p-8 space-y-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                              Validated Current Competencies
                            </h3>
                          </div>
                          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded">
                            Asset Mapping
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {displayAnalysis.detectedSkills.map((skill, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-emerald-200 transition-colors"
                            >
                              <span className="text-[9px] font-bold text-slate-700 uppercase tracking-widest truncate">
                                {skill.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="md:col-span-4 simple-card p-8 bg-purple-900 text-white border-purple-800 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl -mr-16 -mt-16 group-hover:bg-white/10 transition-colors" />
                        <div className="flex items-center gap-3 mb-6 relative z-10">
                          <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white">
                            <Zap className="w-4 h-4" />
                          </div>
                          <h3 className="text-[10px] font-bold text-purple-200 uppercase tracking-[0.2em]">
                            Predict Gap Forecast
                          </h3>
                        </div>
                        <div className="space-y-4 relative z-10">
                          {displayAnalysis.detailedGaps ? (
                            displayAnalysis.detailedGaps.map((gap, i) => (
                              <div
                                key={i}
                                className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group/gap"
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-[11px] font-black uppercase tracking-widest text-purple-100 italic">
                                    {gap.skill}
                                  </span>
                                  <span className={cn(
                                    "text-[7px] font-black px-1.5 py-0.5 rounded text-white flex items-center gap-1",
                                    gap.impact === "High" ? "bg-rose-500" : "bg-amber-500"
                                  )}>
                                    <Zap className="w-2 h-2" /> {gap.impact} PRIORITY
                                  </span>
                                </div>
                                <p className="text-[10px] text-purple-300/80 font-medium leading-relaxed">
                                  {gap.description}
                                </p>
                              </div>
                            ))
                          ) : (
                            displayAnalysis.missingSkills.map((skill, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
                              >
                                <span className="text-[10px] font-black uppercase tracking-widest text-purple-100">
                                  {skill}
                                </span>
                                <span className="text-[7px] font-black bg-rose-500 px-1.5 py-0.5 rounded text-white flex items-center gap-1">
                                  <Zap className="w-2 h-2" /> 24M CRITICAL
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                        <div className="mt-8 pt-4 border-t border-white/10 relative z-10">
                          <p className="text-[9px] text-purple-300 font-medium leading-relaxed italic">
                            Predicted shift in industry standards suggests these
                            domains will become critical baseline requirements
                            for {targetRole} roles by late 2025.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Certifications Section */}
                    <div className="simple-card p-8 space-y-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-600 shadow-lg shadow-amber-500/10">
                          <GraduationCap className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-800 uppercase tracking-widest text-sm">
                            Recommended Certifications
                          </h3>
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                            High-value credentials to maximize career growth
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {(
                          displayAnalysis.topCertifications || [
                            "Industry Standard Foundation",
                            "Domain Specialist Certificate",
                            "Advanced Tooling Professional",
                          ]
                        )
                          .slice(0, 4)
                          .map((cert, i) => (
                            <button
                              key={i}
                              onClick={() =>
                                window.open(
                                  `https://www.google.com/search?q=${encodeURIComponent(cert + " certification " + targetRole)}`,
                                  "_blank",
                                )
                              }
                              className="p-6 bg-slate-50 border border-slate-100 rounded-3xl flex items-start gap-4 group hover:border-purple-300 hover:bg-white transition-all text-left shadow-sm hover:shadow-md"
                            >
                              <div className="w-6 h-6 rounded-full border-2 border-slate-200 flex items-center justify-center shrink-0 group-hover:border-purple-500 group-hover:bg-purple-50">
                                <ArrowRight className="w-3 h-3 text-transparent group-hover:text-purple-500" />
                              </div>
                              <div className="flex flex-col gap-1">
                                <span className="text-[11px] font-bold text-slate-700 leading-snug">
                                  {cert}
                                </span>
                                <span className="text-[8px] font-bold text-purple-600 uppercase tracking-widest">
                                  Get Certified
                                </span>
                              </div>
                            </button>
                          ))}
                      </div>
                    </div>

                    {/* Final CTA Back to Home Section */}
                    <div className="mt-24 p-16 bg-slate-900 rounded-[4rem] text-center space-y-8 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-purple-600/20 blur-[120px] rounded-full -mt-64" />
                      <div className="relative z-10 space-y-4">
                        <h3 className="text-4xl font-black text-white tracking-tight italic">
                          Finished with this profile?
                        </h3>
                        <p className="text-slate-400 max-w-xl mx-auto text-base">
                          You can start a fresh analysis or calibrate for a
                          different role at any time.
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 relative z-10 pt-4">
                        <button
                          onClick={() => {
                            setAnalysisResult(null);
                            setIsActivated(false);
                          }}
                          className="group flex items-center justify-center gap-4 px-12 py-6 bg-white text-slate-900 rounded-3xl font-black uppercase tracking-widest text-sm hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-white/5"
                        >
                          <BrainCircuit className="w-6 h-6" />
                          Predict Gap Analysis
                        </button>
                        <button
                          onClick={() => setActiveTab("roadmap")}
                          className="px-10 py-6 bg-white/10 text-white border border-white/20 rounded-3xl font-black uppercase tracking-widest text-sm hover:bg-white/20 transition-all"
                        >
                          Review Your Full Roadmap
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {activeTab === "roadmap" && (
              <motion.div
                key="roadmap"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                {!isActivated ? (
                  <div className="simple-card text-center py-20 bg-slate-50 border-slate-200">
                    <Rocket className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-slate-800">
                      Learning Roadmap
                    </h3>
                    <p className="text-slate-500 mt-2">
                      Activate the dashboard to generate your personalized
                      learning path.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                          Your Strategic Growth Roadmap
                        </h1>
                        {isDemo && (
                          <span className="text-[10px] bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-bold uppercase tracking-widest border border-amber-200">
                            Preview Data
                          </span>
                        )}
                      </div>
                      <p className="text-slate-500 text-sm max-w-2xl">
                        A technical progression plan designed to bridge your
                        specific skill gaps and align with industry benchmarks
                        for {targetRole}.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {displayRoadmap.phases.map((phase, i) => (
                        <div
                          key={i}
                          className="simple-card p-10 bg-white border-slate-100 shadow-xl relative group overflow-hidden"
                        >
                          <div
                            className={cn(
                              "absolute top-0 left-0 w-2 h-full",
                              i % 2 === 0 ? "bg-purple-500" : "bg-blue-500",
                            )}
                          />

                          <div className="flex items-center gap-4 mb-8">
                            <div
                              className={cn(
                                "w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black shadow-lg",
                                i % 2 === 0
                                  ? "bg-purple-600 shadow-purple-500/20"
                                  : "bg-blue-600 shadow-blue-500/20",
                              )}
                            >
                              {i + 1}
                            </div>
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-slate-900 leading-tight">
                                {phase.title}
                              </h3>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                {phase.duration} Intensive Learning
                              </span>
                            </div>
                          </div>

                          <div className="space-y-8">
                            {/* Prep Phase */}
                            <div className="space-y-3">
                              <h4 className="text-[10px] font-black text-purple-600 uppercase tracking-widest flex items-center gap-2">
                                <Zap className="w-3 h-3" /> Prerequisites & Prep
                              </h4>
                              <div className="grid grid-cols-1 gap-2">
                                {phase.preparation?.map((item, j) => (
                                  <div
                                    key={j}
                                    className="flex gap-2 text-[11px] text-slate-600 font-medium"
                                  >
                                    <div className="w-1 h-1 rounded-full bg-purple-300 mt-1.5 shrink-0" />
                                    <span>{item}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Courses Section */}
                            {phase.courses && phase.courses.length > 0 && (
                              <div className="space-y-3">
                                <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                                  <GraduationCap className="w-3 h-3" />{" "}
                                  Recommended Courses
                                </h4>
                                <div className="space-y-2">
                                  {phase.courses.map((course, j) => (
                                    <a
                                      key={j}
                                      href={course.link}
                                      target="_blank"
                                      rel="no-referrer"
                                      className="flex items-center justify-between p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl hover:bg-emerald-100 transition-colors group/link"
                                    >
                                      <div className="flex flex-col">
                                        <span className="text-[11px] font-bold text-slate-800">
                                          {course.title}
                                        </span>
                                        <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">
                                          {course.provider}
                                        </span>
                                      </div>
                                      <ArrowRight className="w-3 h-3 text-emerald-400 group-hover/link:translate-x-1 transition-transform" />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Core Tech & Projects */}
                            <div className="space-y-3">
                              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                                <Target className="w-3 h-3" /> Core Mastery &
                                Labs
                              </h4>
                              <div className="space-y-4">
                                <div className="flex flex-wrap gap-2">
                                  {phase.technologies.map((tech, j) => (
                                    <span
                                      key={j}
                                      className="px-3 py-1 bg-slate-50 text-slate-600 text-[9px] font-bold uppercase rounded-lg border border-slate-100"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                                <div className="space-y-2">
                                  {phase.projects.map((proj, j) => (
                                    <div
                                      key={j}
                                      className="flex gap-3 p-3 bg-blue-50/30 border border-blue-100/50 rounded-xl text-[11px] text-slate-700 font-bold group-hover:border-blue-200 transition-colors"
                                    >
                                      <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
                                      {proj}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Potential Conflicts / Challenges */}
                            <div className="space-y-3 p-4 bg-rose-50/50 border border-rose-100 rounded-2xl">
                              <h4 className="text-[10px] font-black text-rose-600 uppercase tracking-widest flex items-center gap-2">
                                <AlertCircle className="w-3 h-3" /> Potential
                                Conflict Points
                              </h4>
                              <div className="space-y-2">
                                {phase.challenges?.map((item, j) => (
                                  <div
                                    key={j}
                                    className="flex gap-2 text-[10px] text-rose-700 font-bold leading-relaxed"
                                  >
                                    <div className="w-1 h-1 rounded-full bg-rose-300 mt-1.5 shrink-0" />
                                    <span>{item}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <button
                              onClick={() =>
                                window.open(
                                  `https://www.coursera.org/search?query=${encodeURIComponent(phase.technologies[0] + " " + targetRole)}`,
                                  "_blank",
                                )
                              }
                              className="w-full flex items-center justify-center gap-3 py-4 bg-slate-900 text-white rounded-2xl font-bold uppercase tracking-widest text-[10px] hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10 mt-4 group"
                            >
                              Start Certification Path{" "}
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {activeTab === "interview" && (
              <motion.div
                key="interview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {!isActivated ? (
                  <div className="simple-card text-center py-20 bg-slate-50 border-slate-200">
                    <Target className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-slate-800">
                      Interview Preparation
                    </h3>
                    <p className="text-slate-500 mt-2">
                      Activate the dashboard to see role-specific interview
                      questions.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-bold">Interview Prep</h1>
                        {isDemo && (
                          <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-1 rounded font-bold">
                            PREVIEW QUESTIONS
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <div className="simple-card p-4 bg-emerald-50 border-emerald-100 flex flex-col gap-1">
                          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">
                            Readiness Level
                          </span>
                          <div className="flex items-center justify-between">
                            <span className="text-xl font-black text-slate-800">
                              {displayAnalysis.matchScore > 90
                                ? "Advanced"
                                : displayAnalysis.matchScore > 75
                                  ? "Intermediate"
                                  : "Beginner"}
                            </span>
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          </div>
                        </div>
                        <div className="simple-card p-4 bg-blue-50 border-blue-100 flex flex-col gap-1">
                          <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">
                            Projected Performance
                          </span>
                          <div className="flex items-center justify-between">
                            <span className="text-xl font-black text-slate-800">
                              Top{" "}
                              {displayAnalysis.technicalScore > 90
                                ? "5%"
                                : displayAnalysis.technicalScore > 80
                                  ? "15%"
                                  : "25%"}
                            </span>
                            <Star className="w-5 h-5 text-blue-500" />
                          </div>
                        </div>
                        <div className="simple-card p-4 bg-purple-50 border-purple-100 flex flex-col gap-1">
                          <span className="text-[9px] font-black text-purple-600 uppercase tracking-widest">
                            Focus areas
                          </span>
                          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                            {displayAnalysis.missingSkills?.slice(0, 3).join(", ") ||
                              "Core Skills"}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {displayInterview.map((item, i) => (
                        <div
                          key={i}
                          className="simple-card border-l-4 border-l-indigo-500 p-6 space-y-4 hover:shadow-xl transition-all group/card"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex gap-2">
                              <span
                                className={cn(
                                  "px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest",
                                  item.type === "Technical"
                                    ? "bg-blue-100 text-blue-600"
                                    : "bg-slate-100 text-slate-600",
                                )}
                              >
                                {item.type}
                              </span>
                              {item.difficulty && (
                                <span
                                  className={cn(
                                    "text-[7px] font-black uppercase px-1.5 py-0.5 rounded",
                                    item.difficulty === "Hard"
                                      ? "bg-rose-500 text-white"
                                      : item.difficulty === "Medium"
                                        ? "bg-amber-500 text-white"
                                        : "bg-emerald-500 text-white",
                                  )}
                                >
                                  {item.difficulty}
                                </span>
                              )}
                            </div>
                            {item.platform && (
                              <span className="text-[9px] font-black text-orange-600 uppercase tracking-widest bg-orange-50 px-2 py-1 rounded flex items-center gap-1">
                                <Search className="w-2.5 h-2.5" />{" "}
                                {item.platform}
                              </span>
                            )}
                          </div>
                          <div className="space-y-2">
                            <h4 className="font-bold text-slate-800 leading-tight text-lg">
                              {item.question}
                            </h4>
                          </div>
                          <div className="space-y-2 pt-2 border-t border-slate-50">
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                              <Sparkles className="w-3 h-3 text-indigo-500" />{" "}
                              Strategic Mentality:
                            </p>
                            {item.suggestedPoints.map(
                              (point: string, j: number) => (
                                <div
                                  key={j}
                                  className="flex gap-3 p-3 bg-slate-50/50 rounded-xl text-[11px] text-slate-600 font-medium border border-transparent hover:border-indigo-100 transition-colors"
                                >
                                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                                  <span>{point}</span>
                                </div>
                              ),
                            )}
                          </div>
                          {item.link && (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="no-referrer"
                              className="mt-4 w-full py-3 bg-indigo-50 text-indigo-600 rounded-xl font-black uppercase tracking-widest text-[9px] flex items-center justify-center gap-2 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                            >
                              Practice on {item.platform || "Platform"}{" "}
                              <ArrowRight className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {activeTab === "insights" && (
              <motion.div
                key="insights"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                {!isActivated ? (
                  <div className="simple-card text-center py-20 bg-slate-50 border-slate-200">
                    <LineChart className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-slate-800">
                      Industry Insights
                    </h3>
                    <p className="text-slate-500 mt-2">
                      Activate the dashboard to see the latest market trends for
                      your chosen role.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                          Market Intelligence & Benchmarks
                        </h1>
                        {isDemo && (
                          <span className="text-[10px] bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-bold uppercase tracking-widest border border-amber-200">
                            Market Preview
                          </span>
                        )}
                      </div>
                      <p className="text-slate-500 text-sm max-w-2xl">
                        Real-time data synchronization with hiring signals and
                        salary benchmarks for high-profile {targetRole} roles.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {/* Metric Cards */}
                      <div className="simple-card p-8 bg-indigo-600 text-white border-indigo-700 shadow-xl shadow-indigo-500/10 flex flex-col justify-between">
                        <div className="space-y-2">
                          <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70">
                            Average Annual Salary
                          </span>
                          <h3 className="text-3xl font-black">
                            {displayInsights.averageSalary}
                          </h3>
                          <p className="text-[10px] font-bold text-indigo-200 mt-1 uppercase tracking-widest">
                            {displayInsights.salaryRange}
                          </p>
                        </div>
                        <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                            Global Industry Benchmark
                          </span>
                        </div>
                      </div>

                      <div className="simple-card p-8 bg-white border-slate-100 shadow-lg flex flex-col justify-between overflow-hidden relative">
                        <div className="space-y-4">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                              Market Demand Index
                            </span>
                            <h3 className="text-3xl font-black text-slate-900">
                              {displayInsights.demandIndex}%
                            </h3>
                          </div>

                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${displayInsights.demandIndex}%`,
                              }}
                              className="h-full bg-emerald-500 rounded-full"
                            />
                          </div>
                        </div>
                        <div className="mt-8 pt-4 border-t border-slate-50 flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {displayInsights.demandLevel} Category Velocity
                          </span>
                          <Zap className="w-4 h-4 text-emerald-500" />
                        </div>
                      </div>

                      <div className="simple-card p-8 bg-purple-600 text-white border-purple-700 shadow-xl shadow-purple-500/10 flex flex-col justify-between">
                        <div className="space-y-2">
                          <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70">
                            Market Saturation
                          </span>
                          <h3 className="text-3xl font-black">Low Gaps</h3>
                        </div>
                        <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                            Competitive Index
                          </span>
                          <div className="px-2 py-1 bg-white/20 rounded text-[8px] font-black uppercase tracking-widest">
                            Elite Path
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Detailed Lists */}
                      <div className="simple-card p-10 space-y-8 bg-white border-slate-100 shadow-xl lg:col-span-2">
                        <div className="flex items-center gap-4 border-b border-slate-50 pb-6">
                          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner">
                            <Target className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">
                              Technology Frontier
                            </h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              Stack alignment & emerging core competencies
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                Trending Mastery
                              </span>
                              <div className="h-px flex-1 bg-slate-100 mx-4" />
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {displayInsights.trendingTech.map(
                                (tech: string, i: number) => (
                                  <span
                                    key={i}
                                    className="px-5 py-3 bg-white text-slate-800 text-xs font-bold uppercase rounded-2xl border border-slate-100 shadow-sm hover:border-indigo-300 transition-colors"
                                  >
                                    {tech}
                                  </span>
                                ),
                              )}
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                Emerging Domain
                              </span>
                              <div className="h-px flex-1 bg-slate-100 mx-4" />
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {displayInsights.emergingSkills?.map(
                                (skill: string, i: number) => (
                                  <span
                                    key={i}
                                    className="px-5 py-3 bg-indigo-600 text-white text-xs font-bold uppercase rounded-2xl shadow-lg shadow-indigo-500/20"
                                  >
                                    {skill}
                                  </span>
                                ),
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="simple-card p-10 space-y-8 bg-slate-900 text-white border-slate-800 shadow-2xl relative overflow-hidden group lg:col-span-1">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-transparent opacity-50" />
                        <div className="flex items-center gap-4 relative z-10 border-b border-white/10 pb-6">
                          <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center">
                            <Sparkles className="w-5 h-5" />
                          </div>
                          <h3 className="text-lg font-black uppercase tracking-tighter">
                            Strategic Outlook
                          </h3>
                        </div>
                        <div className="space-y-6 relative z-10">
                          <div className="space-y-4">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              Future Market Trends
                            </span>
                            <ul className="space-y-3">
                              {displayInsights.futureTrends.map(
                                (trend: string, i: number) => (
                                  <li
                                    key={i}
                                    className="text-[11px] text-slate-300 flex gap-4 font-bold items-start p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors"
                                  >
                                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0 mt-1.5" />
                                    {trend}
                                  </li>
                                ),
                              )}
                            </ul>
                          </div>
                          <div className="space-y-4 pt-4 border-t border-white/5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              Top Hiring Partners
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              {displayInsights.hiringCompanies?.map(
                                (company: string, i: number) => (
                                  <div
                                    key={i}
                                    className="px-3 py-2 bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase rounded-lg border border-emerald-500/20 text-center"
                                  >
                                    {company}
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Chatbot */}
      <Chatbot analysisContext={displayAnalysis} />
    </div>
  );
}

function Chatbot({ analysisContext }: { analysisContext: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string }[]
  >([
    {
      role: "assistant",
      text: "Hello! I'm your AI Career Assistant. How can I help with your journey today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await chatAssistant(userMsg, analysisContext);
      setMessages((prev) => [...prev, { role: "assistant", text: response }]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "I'm having a small glitch. Can you try again?",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-96 h-[500px] bg-[#0f172a] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col backdrop-blur-2xl"
          >
            <div className="p-4 bg-gradient-to-r from-purple-600 to-blue-600 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <BrainCircuit className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-white">AI Career Mentor</span>
              </div>
              <button onClick={() => setIsOpen(false)}>
                <X className="w-5 h-5 text-white/80" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex",
                    m.role === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[80%] p-3 rounded-2xl text-sm",
                      m.role === "user"
                        ? "bg-purple-600 text-white rounded-tr-none"
                        : "bg-white/5 border border-white/5 text-white/80 rounded-tl-none",
                    )}
                  >
                    <ReactMarkdown>{m.text}</ReactMarkdown>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/5 p-3 rounded-2xl rounded-tl-none flex gap-1">
                    <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce delay-150" />
                    <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce delay-300" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white/5 border-t border-white/5 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask about your roadmap..."
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-purple-500/50"
              />
              <button
                onClick={handleSend}
                className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center hover:bg-purple-700 transition-colors"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-2xl shadow-xl shadow-purple-500/20 flex items-center justify-center hover:scale-110 active:scale-95 transition-all group relative"
      >
        <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
        <MessageSquare className="w-8 h-8 text-white relative z-10" />
      </button>
    </div>
  );
}
