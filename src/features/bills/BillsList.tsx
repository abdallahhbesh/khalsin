
import { useApp } from '@/context/AppContext';
import { t } from '@/core/i18n';
import { Receipt, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatMoney } from '@/lib/utils-money'; // I'll create this util next call, or inline it for now

export const BillsList = () => {
    const { data, setData, lang, isDarkMode } = useApp();
    const txt = t[lang];

    const deleteBill = (id: number) => {
        if (window.confirm(txt.confirmDeleteBill)) {
            setData(prev => ({ ...prev, bills: prev.bills.filter(b => b.id !== id) }));
        }
    };

    const formatMoney = (amount: number) => {
        return amount.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    };

    const themeText = isDarkMode ? 'text-slate-100' : 'text-slate-800';
    const themeSubText = isDarkMode ? 'text-slate-400' : 'text-slate-500';
    const themeCard = isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';

    if (data.bills.length === 0) {
        return (
            <div className="text-center py-20 flex flex-col items-center animate-fade-in">
                <div className={cn("w-20 h-20 rounded-full flex items-center justify-center mb-4", isDarkMode ? 'bg-slate-800' : 'bg-slate-100')}>
                    <Receipt className="text-slate-400" size={32} />
                </div>
                <p className={cn("font-bold", themeSubText)}>{txt.noBills}</p>
            </div>
        );
    }

    return (
        <div className="animate-fade-in space-y-4 pb-24 h-full overflow-y-auto scrollbar-none pr-1">
            {data.bills.slice().reverse().map(bill => {
                const billTotal = bill.items.reduce((s, i) => s + i.price, 0) * (1 + bill.tax / 100);
                const payerName = data.users.find(u => u.id === bill.payer)?.name || '?';
                return (
                    <div key={bill.id} className={cn("p-5 rounded-2xl shadow-sm border flex justify-between items-center relative overflow-hidden", themeCard)}>
                        <div className={cn("absolute top-0 w-1 h-full bg-violet-500", lang === 'ar' ? 'left-0' : 'right-0')}></div>
                        <div className={lang === 'ar' ? 'pl-2' : 'pr-2'}>
                            <div className={cn("font-bold text-lg", themeText)}>{bill.desc}</div>
                            <div className={cn("text-xs mt-1 font-mono", themeSubText)}>{txt.paidBy} {payerName}</div>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="font-black text-violet-500 text-lg font-mono">{formatMoney(billTotal)}</span>
                            <button onClick={() => deleteBill(bill.id)} className="text-slate-400 hover:text-red-500 p-1"><Trash2 size={16} /></button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
