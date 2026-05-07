'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { GoogleGenAI } from '@google/genai';
import Markdown from 'react-markdown';

export default function Dashboard() {
  const router = useRouter();
  const { user, loading } = useAuth();
  
  const [prompt, setPrompt] = useState('');
  const [output, setOutput] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [enhancementMode, setEnhancementMode] = useState<'Standard' | 'Advanced'>('Standard');
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/auth');
    } catch (err) {
      console.error(err);
    }
  };

  const getAiClient = () => {
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!key) throw new Error("Gemini API Key missing.");
    return new GoogleGenAI({ apiKey: key });
  };

  const handleEnhance = async () => {
    if (!prompt.trim()) return;
    setIsEnhancing(true);
    try {
      const ai = getAiClient();
      const model = enhancementMode === 'Advanced' ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
      const systemInstruction = "You are an expert prompt engineer. You will take the user's raw prompt and enhance it to be highly detailed, clear, to the point, and highly structured to get the best possible result from an AI model. Only output the enhanced prompt, do not add introductory text.";
      
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { systemInstruction }
      });
      if (response.text) {
        setPrompt(response.text);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to enhance prompt.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleConvert = async (format: 'JSON' | 'Markdown') => {
    if (!prompt.trim()) return;
    setIsConverting(true);
    try {
      const ai = getAiClient();
      const model = 'gemini-2.5-flash';
      let systemInstruction = '';
      if (format === 'JSON') {
        systemInstruction = "Convert the user's text strictly into a well-structured JSON format capturing all key details, intents, and parameters. Output raw JSON without markdown formatting blocks.";
      } else {
        systemInstruction = "Convert the user's text strictly into a well-structured Markdown format with appropriate headings, bullet points, and emphasis. Do not add introductory text.";
      }

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { 
          systemInstruction,
          responseMimeType: format === 'JSON' ? 'application/json' : 'text/plain'
        }
      });
      if (response.text) {
        setOutput(response.text);
      }
    } catch (err) {
      console.error(err);
      alert(`Failed to convert to ${format}.`);
    } finally {
      setIsConverting(false);
    }
  };

  const copyToClipboard = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#05060f] text-slate-100 font-sans selection:bg-purple-500/30 overflow-hidden relative">
      {/* Subtle Background Decorations */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] -z-10"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] -z-10"></div>

      {/* Header Section */}
      <header className="flex items-center justify-between px-8 py-6 bg-gradient-to-b from-[#0a0c1a] to-transparent z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="currentColor"><path d="M12 2L14.85 9.15L22 12L14.85 14.85L12 22L9.15 14.85L2 12L9.15 9.15L12 2Z"/></svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">PromptForge <span className="text-purple-400">AI</span></h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-3 py-1.5 bg-slate-800/50 rounded-full border border-slate-700 flex items-center gap-2 hidden md:flex">
            <div className={`w-2 h-2 rounded-full ${isEnhancing || isConverting ? 'bg-purple-500 animate-spin' : 'bg-emerald-500 animate-pulse'}`}></div>
            <span className="text-xs font-mono text-slate-400">API: READY</span>
          </div>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-semibold text-slate-300 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col md:flex-row gap-6 px-4 md:px-8 pb-8 overflow-hidden z-10">
        
        {/* Input Column */}
        <div className="flex-1 flex flex-col gap-4 min-h-0">
          <div className="flex items-center justify-between mb-1 shrink-0">
            <label className="text-sm font-semibold text-slate-400 uppercase tracking-widest pl-1">Input Prompt</label>
            <div className="flex bg-slate-900/80 p-1 rounded-lg border border-slate-800">
              <button 
                onClick={() => setEnhancementMode('Standard')}
                className={`px-4 py-1 text-xs font-medium rounded-md transition-colors ${enhancementMode === 'Standard' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Standard
              </button>
              <button 
                onClick={() => setEnhancementMode('Advanced')}
                className={`px-4 py-1 text-xs font-medium rounded-md transition-colors ${enhancementMode === 'Advanced' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Advanced
              </button>
            </div>
          </div>
          
          <div className="relative flex-1 group min-h-0">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full h-full bg-[#0d0f1f]/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/5 transition-all resize-none text-lg leading-relaxed"
              placeholder="Enter your base prompt here... e.g., 'Write a python script for data analysis'"
            ></textarea>
            
            {/* Gemini Enhance Button */}
            <button 
              onClick={handleEnhance}
              disabled={isEnhancing || !prompt.trim()}
              className="absolute bottom-6 right-6 w-14 h-14 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:shadow-[0_0_30px_rgba(124,58,237,0.6)] transition-all disabled:opacity-50 disabled:hover:scale-100 hover:scale-105 active:scale-95"
            >
              {isEnhancing ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg viewBox="0 0 24 24" className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4"/><path d="M21 5h-4"/></svg>
              )}
            </button>
          </div>
        </div>

        {/* Output Column */}
        <div className="flex-1 flex flex-col gap-4 min-h-0">
          
          {/* Conversion Action Bar */}
          <div className="flex gap-4 shrink-0">
            <button 
              onClick={() => handleConvert('JSON')}
              disabled={isConverting || !prompt.trim()}
              className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl font-bold text-sm uppercase tracking-wider shadow-lg shadow-blue-900/20 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100"
            >
              Convert to JSON
            </button>
            <button 
              onClick={() => handleConvert('Markdown')}
              disabled={isConverting || !prompt.trim()}
              className="flex-1 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold text-sm uppercase tracking-wider shadow-lg shadow-purple-900/20 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100"
            >
              Convert to Markdown
            </button>
          </div>

          <div className="flex-1 relative flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-2 shrink-0">
              <label className="text-sm font-semibold text-slate-400 uppercase tracking-widest pl-1">Generated Structure</label>
              <span className="text-[10px] text-slate-500">v2.4_OUTPUT_STABLE</span>
            </div>
            
            <div className="flex-1 bg-[#020308] border border-slate-800 rounded-2xl overflow-hidden flex flex-col min-h-0">
              <div className="flex-1 p-6 font-mono text-sm md:text-base leading-relaxed text-indigo-300 overflow-auto whitespace-pre-wrap">
                {output || <span className="text-slate-600">Waiting for conversion...</span>}
              </div>
              
              {/* Copy Button Bottom Left */}
              <div className="p-4 border-t border-slate-800/50 bg-slate-900/20 flex justify-start shrink-0">
                <button 
                  onClick={copyToClipboard}
                  disabled={!output}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold transition-colors"
                >
                  {isCopied ? (
                    <>
                      <svg className="w-4 h-4 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"/></svg>
                      Copy Result
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
