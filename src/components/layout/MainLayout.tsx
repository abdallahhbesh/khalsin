import React, { ReactNode } from 'react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { Moon, Sun, ArrowRight, User, LogOut } from 'lucide-react';
import { Logo } from '@/components/ui/logo';

export const MainLayout = ({ children, floatingAction }: { children: ReactNode, floatingAction?: ReactNode }) => {
    const { isDarkMode, toggleTheme, lang, toggleLang, ownerName, appState, setAppState, logout } = useApp();

    const themeClasses = isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-900 text-slate-800';
    const frameClasses = isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-800';

    return (
        <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className={cn("min-h-screen font-sans flex justify-center overflow-hidden transition-colors duration-300", isDarkMode ? 'bg-slate-950' : 'bg-slate-900')}>
            <div className={cn("w-full h-[100dvh] sm:h-screen sm:rounded-[32px] sm:border-8 flex flex-col relative overflow-hidden shadow-2xl transition-colors duration-300", frameClasses)}>

                {/* HEADER */}
                <header className={cn("px-5 py-4 border-b flex items-center justify-between z-10 shrink-0 shadow-sm sticky top-0 transition-colors duration-300", isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100')}>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2"><Logo size="sm" lang={lang} /></div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={toggleLang} className={cn("p-2 rounded-full font-bold text-sm", isDarkMode ? 'text-slate-300' : 'text-slate-600')}>{lang === 'ar' ? 'EN' : 'ع'}</button>
                        <button onClick={toggleTheme} className={cn("p-2 rounded-full transition", isDarkMode ? 'bg-slate-800 text-yellow-400' : 'bg-slate-100 text-slate-600')}>{isDarkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
                        {appState === 'app' && (
                            <button
                                onClick={logout}
                                className={cn("flex items-center gap-2 px-3 py-1.5 rounded-full border transition hover:scale-105 active:scale-95", isDarkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-slate-50 border-slate-100 hover:bg-slate-100')}
                            >
                                <span className={cn("font-bold text-sm", isDarkMode ? 'text-slate-100' : 'text-slate-800')}>{ownerName}</span>
                                <LogOut size={14} className="text-red-500" />
                            </button>
                        )}
                    </div>
                </header>

                {/* CONTENT */}
                <main className={cn("flex-1 flex flex-col overflow-hidden p-2 sm:p-5 transition-colors duration-300")} style={{ backgroundImage: `radial-gradient(${isDarkMode ? '#334155' : '#cbd5e1'} 1px, transparent 1px)`, backgroundSize: '20px 20px', backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc' }}>
                    {children}
                </main>

                {/* FLOATING ACTION LAYER */}
                {floatingAction && (
                    <div className="absolute bottom-24 left-0 w-full pointer-events-none z-50 p-6 flex justify-center items-end">
                        <div className="pointer-events-auto">
                            {floatingAction}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
