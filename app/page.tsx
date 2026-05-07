'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { useAuth } from '@/lib/auth-context';
import { useEffect } from 'react';

export default function LandingPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) return null;

  return (
    <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden bg-[#05060f]">
      {/* Subtle Background Decorations */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] -z-10"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] -z-10"></div>

      <div className="text-center p-12 max-w-2xl">
        <motion.div
           initial={{ opacity: 0, scale: 0.8 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ duration: 0.5 }}
           className="w-20 h-20 mx-auto mb-8 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/20"
        >
          <svg viewBox="0 0 24 24" className="w-10 h-10 text-white" fill="currentColor">
             <path d="M12 2L14.85 9.15L22 12L14.85 14.85L12 22L9.15 14.85L2 12L9.15 9.15L12 2Z"/>
          </svg>
        </motion.div>

        <motion.h1 
          className="text-5xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          PromptForge <span className="text-purple-400">AI</span>
        </motion.h1>
        
        <motion.p 
          className="text-xl mb-12 text-slate-400 leading-relaxed font-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          Transform your raw ideas into masterfully crafted prompts. Highly detailed, clear, and perfectly structured as JSON or Markdown.
        </motion.p>
        
        <motion.button
          onClick={() => router.push('/auth')}
          className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:shadow-[0_0_30px_rgba(124,58,237,0.6)] text-white hover:brightness-110 active:scale-[0.98] transition-all"
        >
          Get Started
        </motion.button>
      </div>
    </div>
  );
}
