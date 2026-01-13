import { useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/core/i18n';
import { calculateSettlement } from './logic';
import { Payment } from '@/core/types';
import { Check, ArrowLeft, Share2, Trash2, Receipt } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/utils-money';

export const Settlement = () => {
    const { data, setData, lang, isDarkMode } = useApp();
    const txt = t[lang];
    const [settlementMode, setSettlementMode] = useState<'smart' | 'detailed'>('smart');

    const settlement = useMemo(() => calculateSettlement(data), [data]);

    const addPayment = (from: number, to: number, amount: number) => {
        if (window.confirm(txt.confirmPayment.replace('{amount}', formatMoney(amount, lang)))) {
            const pay: Payment = { id: Date.now(), from, to, amount, timestamp: Date.now() };
            setData(prev => ({ ...prev, payments: [...prev.payments, pay] }));
        }
    };

    const resetAll = () => {
        if (window.confirm(txt.confirmReset)) {
            setData(prev => ({ ...prev, bills: [], payments: [] }));
        }
    };

    const shareWhatsApp = () => {
        let text = txt.shareHeader;
        if (settlementMode === 'smart') {
            settlement.transactions.forEach(t => {
                const from = data.users.find(u => u.id === t.from)?.name;
                const to = data.users.find(u => u.id === t.to)?.name;
                text += `${from} ${txt.paysTo} ${to}: ${formatMoney(t.amount, lang)}\n`;
            });
        } else {
            text += txt.shareDetailsHeader;
            settlement.detailedBills.forEach(b => {
                text += `\n--- ${b.desc} ---\n`;
                b.debts.forEach(d => {
                    const from = data.users.find(u => u.id === d.from)?.name;
                    const to = data.users.find(u => u.id === d.to)?.name;
                    text += `${from} ${txt.owesTo} ${to}: ${formatMoney(d.amount, lang)}\n`;
                });
            });
        }
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    };

    const themeText = isDarkMode ? 'text-slate-100' : 'text-slate-800';
    const themeSubText = isDarkMode ? 'text-slate-400' : 'text-slate-500';
    const themeCard = isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
    const themeTabActive = isDarkMode ? 'bg-slate-700 text-white' : 'bg-white text-slate-800 shadow-sm';
    const themeTabInactive = isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700';

    return (
        <div className="animate-fade-in h-full flex flex-col overflow-hidden">
            {/* SCROLLABLE CONTENT */}
            <div className="flex-1 overflow-y-auto scrollbar-none space-y-6 pb-6 pr-1">
                <div className={cn("p-1 rounded-2xl flex shrink-0", isDarkMode ? 'bg-slate-900' : 'bg-slate-200')}>
                    <button onClick={() => setSettlementMode('smart')} className={cn("flex-1 py-2.5 rounded-xl text-sm font-bold transition-all", settlementMode === 'smart' ? themeTabActive : themeTabInactive)}>{txt.smartSettlement}</button>
                    <button onClick={() => setSettlementMode('detailed')} className={cn("flex-1 py-2.5 rounded-xl text-sm font-bold transition-all", settlementMode === 'detailed' ? themeTabActive : themeTabInactive)}>{txt.detailedSettlement}</button>
                </div>

                {settlementMode === 'smart' && (
                    <>
                        <div className="space-y-3">
                            <h3 className={cn("font-bold px-1", themeText)}>{txt.netDues}</h3>
                            {settlement.transactions.length === 0 ? (
                                <div className="bg-emerald-500/10 text-emerald-600 p-8 rounded-3xl text-center border border-emerald-500/20">
                                    <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-emerald-500 shadow-sm", isDarkMode ? 'bg-slate-800' : 'bg-white')}><Check size={24} /></div>
                                    <b className="block">{txt.allSettled}</b>
                                </div>
                            ) : (
                                settlement.transactions.map((t, idx) => {
                                    const fromName = data.users.find(u => u.id === t.from)?.name;
                                    const toName = data.users.find(u => u.id === t.to)?.name;
                                    return (
                                        <div key={idx} className={cn("p-5 rounded-2xl shadow-sm border flex justify-between items-center relative overflow-hidden", themeCard)}>
                                            <div className={cn("absolute top-0 w-1 h-full bg-emerald-500", lang === 'ar' ? 'right-0' : 'left-0')}></div>
                                            <div className="text-sm flex items-center gap-3">
                                                <div className="flex flex-col items-center w-16 text-center"><span className={cn("font-bold truncate w-full", themeText)}>{fromName}</span><span className="text-[10px] text-red-400 font-bold">{txt.pays}</span></div>
                                                <div className={lang === 'ar' ? '' : 'rotate-180'}><ArrowLeft size={16} className="text-slate-400" /></div>
                                                <div className="flex flex-col items-center w-16 text-center"><span className={cn("font-bold truncate w-full", themeText)}>{toName}</span><span className="text-[10px] text-emerald-500 font-bold">{txt.receives}</span></div>
                                            </div>
                                            <div className={cn("flex items-center gap-3 pl-2 pr-4 py-2 rounded-xl", isDarkMode ? 'bg-slate-900' : 'bg-slate-50')}>
                                                <span className="font-black text-violet-500 text-lg font-mono">{formatMoney(t.amount, lang)}</span>
                                                <button onClick={() => addPayment(t.from, t.to, t.amount)} className="bg-emerald-500 text-white p-2 rounded-lg shadow-md hover:bg-emerald-600 active:scale-95 transition"><Check size={16} /></button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                        <div className={cn("rounded-[24px] p-6 shadow-sm border", themeCard)}>
                            <h4 className={cn("font-bold text-xs mb-4 uppercase", themeSubText)}>{txt.balanceSummary}</h4>
                            <div className="space-y-3">
                                {/* FILTER: Only show ACTIVE users - no trace of absent users */}
                                {data.users.filter(u => u.isActive !== false).map(u => {
                                    const bal = settlement.balances[u.id] || 0;
                                    if (Math.abs(bal) < 0.1 && data.bills.length > 0) return null;
                                    const isPos = bal > 0;
                                    return (
                                        <div key={u.id} className={cn("flex justify-between items-center text-sm py-2 border-b last:border-0", isDarkMode ? 'border-slate-700' : 'border-slate-50')}>
                                            <span className={cn("font-bold", themeText)}>{u.name}</span>
                                            <span className={cn("font-bold dir-ltr font-mono", isPos ? 'text-emerald-500' : 'text-red-500')}>{formatMoney(bal, lang)}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                )}

                {settlementMode === 'detailed' && (
                    <div className="space-y-4">
                        {settlement.detailedBills.length === 0 ? (
                            <div className={cn("text-center py-10", themeSubText)}>{txt.noBills}</div>
                        ) : (
                            settlement.detailedBills.map(bill => (
                                <div key={bill.id} className={cn("rounded-3xl border overflow-hidden", themeCard)}>
                                    <div className={cn("p-4 flex justify-between items-center", isDarkMode ? 'bg-slate-800' : 'bg-slate-50')}>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-violet-500 text-white flex items-center justify-center shadow-md shadow-violet-500/20"><Receipt size={18} /></div>
                                            <div><div className={cn("font-bold", themeText)}>{bill.desc}</div><div className={cn("text-[10px]", themeSubText)}>{txt.paidBy} {data.users.find(u => u.id === bill.payer)?.name}</div></div>
                                        </div>
                                        <div className="text-sm font-black text-violet-500 font-mono">{formatMoney(bill.items.reduce((s, i) => s + i.price, 0) * (1 + bill.tax / 100), lang)}</div>
                                    </div>
                                    <div className="p-2 space-y-1">
                                        {bill.debts.map((debt, idx) => {
                                            const debtorName = data.users.find(u => u.id === debt.from)?.name;
                                            return (
                                                <div key={idx} className={cn("flex justify-between items-center p-3 rounded-2xl", isDarkMode ? 'bg-slate-900/50' : 'bg-white')}>
                                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-400"></div><span className="text-sm font-bold text-slate-700 dark:text-slate-300">{debtorName}</span><span className={cn("text-xs", themeSubText)}>{txt.owe}</span></div>
                                                    <span className={cn("font-mono font-bold", themeText)}>{formatMoney(debt.amount, lang)}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* FIXED FOOTER */}
            <div className="shrink-0 pt-4 mt-auto border-t grid grid-cols-2 gap-3 z-10 bg-inherit pb-2 sm:pb-0">
                <Button onClick={shareWhatsApp} variant="whatsapp"><Share2 size={18} className="mr-2" /> {txt.whatsapp}</Button>
                <Button onClick={resetAll} variant="destructive" className={cn("bg-transparent border-2 border-red-500/20 text-red-500 hover:bg-red-500/10 shadow-none")}>
                    <Trash2 size={18} className="mr-2" /> {txt.reset}
                </Button>
            </div>
        </div>
    );
};
