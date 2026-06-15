import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  BrainCircuit, 
  Briefcase, 
  CheckCircle2, 
  ChevronRight, 
  Cpu, 
  FileText, 
  Globe, 
  GraduationCap, 
  LayoutDashboard, 
  LineChart, 
  MessageSquare, 
  Rocket, 
  ShieldCheck, 
  Target, 
  TrendingUp,
  Zap,
  Menu,
  X,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { cn } from '../lib/utils';

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#fffcf9] text-slate-900 overflow-x-hidden font-sans selection:bg-peach-200">
      {/* Background blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-peach-100/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-100/40 rounded-full blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl blur-[1px] opacity-20"></div>
              <div className="relative w-8 h-8 bg-white rounded-lg shadow-sm border border-slate-100 flex items-center justify-center">
                <BrainCircuit className="w-5 h-5 text-purple-600" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black tracking-tighter text-slate-900 leading-none">AI POWERED INTELLIGENT</span>
              <span className="text-[7px] font-bold text-slate-400 uppercase tracking-[0.1em] leading-tight mt-0.5">
                Skill Gap Analysis Tool
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
            <button 
              onClick={onStart}
              className="px-5 py-2 bg-slate-900 text-white rounded-lg hover:bg-black transition-all font-bold"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex flex-col items-center mb-16 px-4">
              <motion.h1 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: [0, 0.71, 0.2, 1.01] }}
                className="text-center"
              >
                <div className="relative inline-block py-4 w-full">
                  <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter text-slate-900 block leading-[1.2] uppercase">
                    <span className="inline-block whitespace-nowrap">AI POWERED <span className="text-indigo-600 italic-serif tracking-tight px-1 lowercase">skill gap</span></span>
                    <br />
                    <span className="inline-block whitespace-nowrap">ANALYSIS TOOL <span className="text-slate-400 font-light lowercase italic-serif tracking-tight px-1">for</span> JOB SEEKERS</span>
                  </h1>
                </div>
              </motion.h1>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 2 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-radial from-purple-50/70 via-transparent to-transparent rounded-full blur-[100px] -z-10"
              />
            </div>
            <p className="text-lg text-slate-500 mb-10 max-w-2xl mx-auto">
              Get personalized roadmaps, resume analysis, and interview practice to help you land your dream job faster.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={onStart}
                className="w-full sm:w-auto px-8 py-4 bg-purple-600 text-white rounded-xl font-bold text-lg hover:bg-purple-700 transition-all shadow-lg shadow-purple-200"
              >
                Analyze my Resume
              </button>
              <button 
                onClick={onStart}
                className="w-full sm:w-auto px-8 py-4 bg-white border border-slate-200 text-slate-900 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all"
              >
                View Dashboard
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">How it works</h2>
            <p className="text-slate-500 mt-2">Simple tools to boost your professional growth.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: <FileText className="text-purple-600" />, title: "Resume AI", desc: "Scan your resume to find missing skills and improvements." },
              { icon: <Target className="text-peach-600" />, title: "Smart Roadmaps", desc: "A clear step-by-step plan to learn the skills you need." },
              { icon: <MessageSquare className="text-indigo-600" />, title: "Interview Prep", desc: "Practice common questions with our AI-powered coach." }
            ].map((feature, i) => (
              <div key={i} className="simple-card">
                <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto p-12 rounded-3xl bg-purple-600 text-white text-center shadow-xl">
          <h2 className="text-3xl font-bold mb-4">
            Ready to grow your career?
          </h2>
          <p className="text-purple-100 mb-8">
            Join professionals using AI intelligence to stay ahead of the curve.
          </p>
          <button 
            onClick={onStart}
            className="px-8 py-4 bg-white text-purple-600 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-lg active:scale-95"
          >
            Start Analyzing Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-slate-100 bg-white">
        <div className="max-w-5xl mx-auto flex flex-col items-center gap-4 text-center">
          <div className="flex flex-col items-center gap-2">
            <p className="text-slate-500 text-sm font-medium">
              &copy; 2026 Simplified career growth.
            </p>
            <p className="text-slate-400 text-[10px] uppercase font-bold tracking-[0.3em]">
              Made by Aishwarya S Hiremath
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
