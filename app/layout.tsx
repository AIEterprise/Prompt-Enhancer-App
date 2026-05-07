import type {Metadata} from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';

export const metadata: Metadata = {
  title: 'PromptForge AI',
  description: 'Immersive and powerful prompt configuration tool powered by Gemini.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="h-full">
      <body suppressHydrationWarning className="bg-[#05060f] text-slate-100 font-sans selection:bg-purple-500/30 overflow-hidden h-full flex flex-col m-0">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
