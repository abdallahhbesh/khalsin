import React from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/core/i18n';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const Register = () => {
    const { lang, toggleLang, isDarkMode, toggleTheme, setAppState, ownerName, setOwnerName, data, setData } = useApp();
    const txt = t[lang];

    const handleRegister = () => {
        if (!ownerName.trim()) return alert(txt.alertName);
        localStorage.setItem('shella_owner_name', ownerName);
        if (data.users.length === 0) {
            const me = { id: Date.now(), name: ownerName, isActive: true };
            setData(prev => ({ ...prev, users: [me] }));
        }
        setAppState('app');
    };

    return (
        <div>
            <button onClick={() => setAppState('welcome')} className={cn("mb-8 flex items-center gap-2 font-bold transition", isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900')}>
                <div className={lang === 'ar' ? '' : 'rotate-180'}><ArrowRight size={20} /></div> {txt.back}
            </button>
            <div className="w-full animate-slide-up mt-36 sm:mt-48">
                <div className='text-center'>
                    <h2 className="text-4xl font-black mb-3">{txt.regTitle}</h2>
                    <p className={cn("mb-8", isDarkMode ? 'text-slate-400' : 'text-slate-500')}>{txt.regDesc}</p>
                </div>
                <div className={cn("p-1 rounded-2xl w-full md:w-3/4 lg:w-1/2 mx-auto border mb-6 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/20 transition", isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200')}>
                    <Input
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className={cn("w-full py-4 px-6  rounded-xl text-lg font-bold outline-none border-none bg-transparent h-auto", isDarkMode ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-300')}
                        placeholder={txt.regPlaceholder}
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
                    />
                </div>
                <div className="flex items-center justify-center">
                    <Button onClick={handleRegister} size="lg" className="w-full mx-auto rounded-2xl font-black text-lg py-6">{txt.regBtn}</Button>
                </div>
            </div>
        </div>
    );
};
