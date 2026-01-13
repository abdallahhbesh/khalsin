import React from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/core/i18n';
import { Logo } from '@/components/ui/logo';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export const Welcome = () => {
    const { lang, toggleLang, isDarkMode, toggleTheme, setAppState } = useApp();
    const txt = t[lang];

    return (
        <div className="w-full h-full flex flex-col items-center justify-center text-center space-y-10 animate-fade-in py-10">
            <div className="relative">
                <div className="absolute inset-0 bg-violet-500 blur-[80px] opacity-30 rounded-full animate-pulse"></div>
                <Logo size="xl" className="relative z-10 transform rotate-6 hover:rotate-0 transition duration-500 hover:scale-110 cursor-pointer" lang={lang} />
            </div>
            <div className="space-y-4">
                <h1 className={cn("text-5xl font-black tracking-tight", isDarkMode ? 'text-white' : 'text-slate-900')}>{txt.appName}</h1>
                <p className={cn("text-lg max-w-[280px] mx-auto leading-relaxed", isDarkMode ? 'text-slate-400' : 'text-slate-500')}>{txt.welcomeDesc}</p>
            </div>
            <Button onClick={() => setAppState('register')} size="lg" className="w-full md:w-1/2 lg:w-1/3 rounded-2xl font-black text-lg py-6 transition-all duration-300 ease-out transform hover:scale-[1.02] active:scale-[0.98]">
                {txt.startBtn} <div className={lang === 'ar' ? 'rotate-180' : ''}><ArrowRight size={20} /></div>
            </Button>
        </div>
    );
};
