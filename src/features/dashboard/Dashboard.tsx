
import { useApp } from '@/context/AppContext';
import { t } from '@/core/i18n';
import { useMemo } from 'react';
import { Receipt, Users, Calculator, Store, Wallet, PieChart, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface DashboardProps {
    onNavigate: (view: any) => void;
}

export const Dashboard = ({ onNavigate }: DashboardProps) => {
    const { data, lang, isDarkMode } = useApp();
    const txt = t[lang];

    const activeUsers = useMemo(() => data.users.filter(u => u.isActive !== false), [data.users]);

    const totalSpent = data.bills.reduce((acc, bill) => {
        const itemsTotal = bill.items.reduce((sum, item) => sum + item.price, 0);
        return acc + (itemsTotal * (1 + bill.tax / 100));
    }, 0);

    const formatMoney = (amount: number) => {
        return amount.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    };

    const themeText = isDarkMode ? 'text-slate-100' : 'text-slate-800';
    const themeSubText = isDarkMode ? 'text-slate-400' : 'text-slate-500';

    return (
        <div className="animate-fade-in space-y-6 sm:pb-24 h-full overflow-y-auto scrollbar-none pr-1">
            {/* SUMMARY CARD */}
            <div className="bg-gradient-to-br from-violet-900 to-violet-950 rounded-[32px] px-8 py-4 sm:px-8 sm:py-8 text-white shadow-xl shadow-violet-900/20 relative overflow-hidden border border-violet-800/50">
                <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
                    <PieChart className="absolute top-4 right-4 w-24 h-24 text-white" /><TrendingUp className="absolute bottom-4 left-4 w-32 h-32 text-white" />
                    <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.05)_50%,transparent_75%,transparent_100%)] bg-[length:20px_20px]"></div>
                </div>
                <div className="relative z-10">
                    <div className="text-violet-200 text-sm font-bold mb-2 opacity-90 uppercase tracking-wider flex items-center gap-2"><Wallet size={16} /> {txt.totalSpent}</div>
                    <div className="text-5xl font-black tracking-tight flex items-baseline gap-2 font-mono">{formatMoney(totalSpent)} <span className="text-2xl font-sans font-medium opacity-60">{txt.currency}</span></div>
                    <div className="flex flex-wrap gap-3 mt-8">
                        <button onClick={() => onNavigate('bills')} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full text-xs font-bold backdrop-blur-md border border-white/10 flex items-center gap-2 transition active:scale-95"><Receipt size={14} /> {data.bills.length} {txt.bills}</button>
                        <button onClick={() => onNavigate('friends')} className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full text-xs font-bold backdrop-blur-md border border-white/10 flex items-center gap-2 transition active:scale-95"><Users size={14} /> {activeUsers.length} {txt.present}</button>
                    </div>
                </div>
            </div>

            {/* NAVIGATION GRID */}
            <div className="grid grid-cols-2 gap-2 sm:gap-4 mt-2">
                <button onClick={() => onNavigate('bills')} className={cn("p-4 sm:p-6 rounded-[24px] shadow-sm hover:shadow-md transition flex flex-col items-center gap-3 group active:scale-[0.98] border", isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100')}>
                    <div className="w-14 h-14 bg-violet-500/10 text-violet-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition duration-300"><Receipt size={26} strokeWidth={2} /></div>
                    <div className="text-center"><div className={cn("font-bold text-lg", themeText)}>{txt.billsBtn}</div><div className={cn("text-xs font-medium", themeSubText)}>{txt.billsDesc}</div></div>
                </button>
                <button onClick={() => onNavigate('settle')} className={cn("p-4 sm:p-6 rounded-[24px] shadow-sm hover:shadow-md transition flex flex-col items-center gap-3 group active:scale-[0.98] border", isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100')}>
                    <div className="w-14 h-14 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition duration-300"><Calculator size={26} strokeWidth={2} /></div>
                    <div className="text-center"><div className={cn("font-bold text-lg", themeText)}>{txt.settleBtn}</div><div className={cn("text-xs font-medium", themeSubText)}>{txt.settleDesc}</div></div>
                </button>
                <button onClick={() => onNavigate('friends')} className={cn("p-4 sm:p-6 rounded-[24px] shadow-sm hover:shadow-md transition flex flex-col items-center gap-3 group active:scale-[0.98] border", isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100')}>
                    <div className="w-14 h-14 bg-purple-500/10 text-purple-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition duration-300"><Users size={26} strokeWidth={2} /></div>
                    <div className="text-center"><div className={cn("font-bold text-lg", themeText)}>{txt.friendsBtn}</div><div className={cn("text-xs font-medium", themeSubText)}>{txt.friendsDesc}</div></div>
                </button>
                <button onClick={() => onNavigate('places')} className={cn("p-4 sm:p-6 rounded-[24px] shadow-sm hover:shadow-md transition flex flex-col items-center gap-3 group active:scale-[0.98] border", isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100')}>
                    <div className="w-14 h-14 bg-orange-500/10 text-orange-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition duration-300"><Store size={26} strokeWidth={2} /></div>
                    <div className="text-center"><div className={cn("font-bold text-lg", themeText)}>{txt.pricesBtn}</div><div className={cn("text-xs font-medium", themeSubText)}>{txt.pricesDesc}</div></div>
                </button>
            </div>
        </div>
    );
};
