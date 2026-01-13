import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/core/i18n';
import { Bill, BillItem } from '@/core/types';
import { Filter, ScrollText, Check, X, CheckSquare, Plus, Trash2, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CreateBillProps {
    onDone: () => void;
}

export const CreateBill = ({ onDone }: CreateBillProps) => {
    const { data, setData, lang, isDarkMode, ownerName } = useApp();
    const txt = t[lang];

    // Forms State
    const [billDesc, setBillDesc] = useState('');
    const [billPayer, setBillPayer] = useState<number | ''>('');
    const [billTax, setBillTax] = useState<string>('');
    const [billItems, setBillItems] = useState<BillItem[]>([]);
    const [itemName, setItemName] = useState('');
    const [itemPrice, setItemPrice] = useState('');
    const [defaultConsumers, setDefaultConsumers] = useState<number[]>([]);

    // Modals State
    const [showMenuSelection, setShowMenuSelection] = useState(false);
    const [showDefaultConsumersModal, setShowDefaultConsumersModal] = useState(false);
    const [selectedMenuItems, setSelectedMenuItems] = useState<Set<string>>(new Set());
    const [activeItemIdx, setActiveItemIdx] = useState<number | null>(null);

    // Derived State
    const activeUsers = data.users.filter(u => u.isActive !== false);

    // Initial Setup
    useEffect(() => {
        const ownerUser = data.users.find(u => u.name === ownerName);
        if (ownerUser && ownerUser.isActive !== false) {
            setBillPayer(ownerUser.id);
        } else {
            const firstActive = data.users.find(u => u.isActive !== false);
            setBillPayer(firstActive ? firstActive.id : '');
        }
        const activeIds = activeUsers.map(u => u.id);
        setDefaultConsumers(activeIds);
    }, []); // Run once on mount

    const addSingleItem = () => {
        const name = itemName.trim() || txt.item;
        const price = parseFloat(itemPrice);

        if (isNaN(price) || price <= 0) {
            alert(txt.alertFormat);
            return;
        }

        // Logic: If no default consumers selected, default to payer only
        // The user requested: "if I don't select anyone, it remains divided on the one who paid"
        // This implies consumers list should be [billPayer] if defaultConsumers is empty.
        // We need to ensure billPayer is a number.
        const payerId = Number(billPayer);
        const consumers = defaultConsumers.length > 0
            ? [...defaultConsumers]
            : (payerId ? [payerId] : []);

        const newItem: BillItem = {
            id: Date.now() + Math.random(),
            name,
            price,
            consumers
        };

        setBillItems([...billItems, newItem]);
        setItemName('');
        setItemPrice('');
    };

    const saveBill = () => {
        if (!billDesc || !billPayer || billItems.length === 0) return alert(txt.alertData);
        const newBill: Bill = {
            id: Date.now(),
            desc: billDesc,
            payer: Number(billPayer),
            tax: parseFloat(billTax) || 0,
            items: billItems,
            timestamp: Date.now()
        };
        setData(prev => ({ ...prev, bills: [...prev.bills, newBill] }));
        onDone();
    };

    const toggleMenuSelection = (placeId: number, itemIdx: number) => {
        const key = `${placeId}|${itemIdx}`;
        const newSet = new Set(selectedMenuItems);
        if (newSet.has(key)) newSet.delete(key);
        else newSet.add(key);
        setSelectedMenuItems(newSet);
    };

    const addSelectedFromMenu = () => {
        const itemsToAdd: BillItem[] = [];
        selectedMenuItems.forEach(key => {
            const [placeIdStr, itemIdxStr] = key.split('|');
            const place = data.places.find(p => p.id === Number(placeIdStr));
            if (place) {
                const item = place.items[Number(itemIdxStr)];
                if (item) {
                    itemsToAdd.push({
                        id: Date.now() + Math.random() + itemsToAdd.length,
                        name: `${item.name} (${place.name})`,
                        price: item.price,
                        consumers: [...defaultConsumers]
                    });
                }
            }
        });
        setBillItems([...billItems, ...itemsToAdd]);
        setSelectedMenuItems(new Set());
        setShowMenuSelection(false);
    };

    const toggleDefaultConsumer = (userId: number) => {
        setDefaultConsumers(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);
    };

    const toggleConsumerForActiveItem = (userId: number) => {
        if (activeItemIdx === null) return;
        setBillItems(prev => prev.map((item, idx) => {
            if (idx !== activeItemIdx) return item;
            const hasUser = item.consumers.includes(userId);
            return { ...item, consumers: hasUser ? item.consumers.filter(id => id !== userId) : [...item.consumers, userId] };
        }));
    };

    const toggleSelectAll = () => {
        if (defaultConsumers.length === activeUsers.length) {
            setDefaultConsumers([]);
        } else {
            setDefaultConsumers(activeUsers.map(u => u.id));
        }
    };

    const themeText = isDarkMode ? 'text-slate-100' : 'text-slate-800';
    const themeSubText = isDarkMode ? 'text-slate-400' : 'text-slate-500';
    const themeCard = isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';
    const themeInput = isDarkMode ? 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500' : 'bg-white border-slate-200 text-slate-800';
    const themeModalBg = isDarkMode ? 'bg-slate-900' : 'bg-white';
    const themeSecondaryBtn = isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600';

    const itemsTotal = billItems.reduce((sum, item) => sum + item.price, 0);
    const taxAmount = itemsTotal * (parseFloat(billTax) || 0) / 100;
    const billTotal = itemsTotal + taxAmount;

    return (
        <div className="animate-fade-in h-full flex flex-col overflow-hidden">
            {/* TOP FIXED SECTION */}
            <div className="shrink-0 space-y-4 mb-4">
                {/* Form Fields Card */}
                <div className={cn("p-4 rounded-[24px] shadow-sm border space-y-3", themeCard)}>
                    <div>
                        <label className={cn("text-[10px] font-black mb-1 block uppercase tracking-wider", themeSubText)}>{txt.details}</label>
                        <Input value={billDesc} onChange={e => setBillDesc(e.target.value)} placeholder={txt.descPlaceholder} className={cn("w-full h-auto py-2.5 text-sm", themeInput)} />
                    </div>
                    <div className="flex gap-2">
                        <div className="flex-[2]">
                            <label className={cn("text-[10px] font-black mb-1 block uppercase tracking-wider", themeSubText)}>{txt.whoPaid}</label>
                            <select value={billPayer} onChange={e => setBillPayer(Number(e.target.value))} className={cn("w-full border rounded-xl px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-violet-500 outline-none appearance-none h-[42px]", themeInput)}>
                                <option value="">{txt.select}</option>
                                {activeUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                            </select>
                        </div>
                        <div className="flex-1">
                            <label className={cn("text-[10px] font-black mb-1 block uppercase tracking-wider", themeSubText)}>{txt.tax}</label>
                            <Input type="number" placeholder="0" value={billTax} onChange={e => setBillTax(e.target.value)} className={cn("w-full text-center h-auto py-2.5 text-sm font-black", themeInput)} />
                        </div>
                    </div>
                </div>

                {/* Add Header + Buttons */}
                <div className="flex items-center justify-between px-1">
                    <h3 className={cn("font-bold text-sm", themeText)}>{txt.addItems}</h3>
                    <div className="flex gap-1.5">
                        <button onClick={() => setShowDefaultConsumersModal(true)} className={cn("flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-black border transition", defaultConsumers.length > 0 ? 'bg-violet-500/10 text-violet-500 border-violet-500/30' : `${themeSecondaryBtn} border-slate-300`)}>
                            <Filter size={12} />{defaultConsumers.length === activeUsers.length ? txt.splitAll : txt.splitCount.replace('{n}', String(defaultConsumers.length))}
                        </button>
                        {data.places.length > 0 && (
                            <button onClick={() => setShowMenuSelection(true)} className="flex items-center gap-1.5 bg-orange-500/10 text-orange-600 px-2.5 py-1.5 rounded-lg text-[10px] font-black border border-orange-500/30 hover:bg-orange-500/20 transition">
                                <ScrollText size={12} />{txt.menu}
                            </button>
                        )}
                    </div>
                </div>

                {/* Quick Add Area */}
                <div className={cn("p-1.5 rounded-2xl shadow-sm border", themeCard)}>
                    <div className="flex gap-2 items-center">
                        <Input
                            value={itemName}
                            onChange={e => setItemName(e.target.value)}
                            placeholder={txt.itemNamePlaceholder}
                            className={cn("flex-1 h-12 text-sm font-medium min-w-0 px-3", themeInput)}
                            onKeyDown={e => e.key === 'Enter' && itemPrice && addSingleItem()}
                        />
                        <div className="w-[1px] h-8 bg-slate-200 dark:bg-slate-700 shrink-0"></div>
                        <Input
                            type="number"
                            value={itemPrice}
                            onChange={e => setItemPrice(e.target.value)}
                            placeholder={txt.itemPricePlaceholder}
                            className={cn("w-20 h-12 text-sm font-black text-center px-1", themeInput)}
                            onKeyDown={e => e.key === 'Enter' && itemPrice && addSingleItem()}
                        />
                        <Button
                            onClick={addSingleItem}
                            disabled={!itemPrice.trim()}
                            className="w-12 h-12 shrink-0 rounded-xl font-black shadow-md bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 p-0 flex items-center justify-center"
                        >
                            <Plus size={24} />
                        </Button>
                    </div>
                </div>
            </div>

            {/* MIDDLE SCROLLABLE PART (Only Items List) */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0 py-2 scrollbar-none">
                {billItems.length === 0 && (
                    <div className={cn("text-center text-xs py-8 p-6 rounded-2xl border border-dashed", themeSubText, isDarkMode ? 'border-slate-800' : 'border-slate-200')}>
                        {txt.noItems}
                    </div>
                )}
                {billItems.map((item, idx) => {
                    const allSelected = item.consumers.length >= activeUsers.length;
                    return (
                        <div key={item.id} className={cn("border rounded-xl p-3 shadow-sm relative", themeCard)}>
                            <div className={cn("absolute top-1/2 -left-1 w-2 h-4 rounded-r-full", isDarkMode ? 'bg-slate-950' : 'bg-slate-50')}></div>
                            <div className={cn("absolute top-1/2 -right-1 w-2 h-4 rounded-l-full", isDarkMode ? 'bg-slate-950' : 'bg-slate-50')}></div>

                            <div className="flex justify-between items-center gap-2">
                                <div className="flex-1 min-w-0">
                                    <div className={cn("font-bold text-sm truncate", themeText)}>{item.name}</div>
                                    {activeUsers.length > 0 && (
                                        <button onClick={() => setActiveItemIdx(idx)} className={cn("flex items-center gap-1 mt-0.5 text-[10px] font-bold transition px-1.5 py-0.5 rounded", item.consumers.length === 0 ? 'bg-red-500/10 text-red-500 animate-pulse' : 'text-slate-400 hover:text-violet-500')}>
                                            <Users size={10} />{item.consumers.length === 0 ? txt.determineParticipants : (allSelected ? txt.all : `${item.consumers.length} ${txt.participants}`)}
                                        </button>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <div className="flex flex-col items-end"><span className="bg-violet-500/10 text-violet-500 px-2 py-0.5 rounded text-xs font-black font-mono">{item.price}</span></div>
                                    <button onClick={() => { const n = [...billItems]; n.splice(idx, 1); setBillItems(n); }} className="text-red-400 p-1 hover:bg-red-500/10 rounded-lg"><Trash2 size={14} /></button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* FIXED FOOTER AREA */}
            <div className="shrink-0 pt-4 mt-auto border-t space-y-3 z-10 bg-inherit transition-colors duration-300 flex flex-col items-center">
                {billItems.length > 0 && (
                    <div className={cn("w-full md:w-96 p-4 rounded-[20px] border-2 shadow-xl relative overflow-hidden", isDarkMode ? 'bg-slate-900 border-violet-600/40' : 'bg-white border-violet-400/50')}>
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-purple-500/5 pointer-events-none"></div>
                        <div className="relative flex justify-between items-center">
                            <div className="flex-1">
                                <div className={cn("text-[10px] font-black uppercase mb-1 tracking-wide", themeSubText)}>{lang === 'ar' ? 'إجمالي الفاتورة' : 'Total Bill'}</div>
                                <div className="flex flex-col gap-0.5">
                                    <div className={cn("text-xs font-bold", themeSubText)}>
                                        {lang === 'ar' ? 'الأصناف' : 'Items'}: <span className="font-mono font-black text-violet-600">{billItems.length}</span> <span className="text-[10px] opacity-70">{lang === 'ar' ? 'صنف' : 'items'}</span>
                                    </div>
                                    {parseFloat(billTax) > 0 && (
                                        <div className={cn("text-xs font-bold", themeSubText)}>
                                            {lang === 'ar' ? 'الضريبة' : 'Tax'} ({billTax}%): <span className="font-mono font-bold text-orange-500">+{taxAmount.toFixed(2)}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-black font-mono bg-gradient-to-br from-violet-600 via-violet-500 to-purple-600 bg-clip-text text-transparent drop-shadow-sm leading-none">
                                    {billTotal.toFixed(2)}
                                </div>
                                <div className={cn("text-[10px] font-black uppercase tracking-wide mt-1", themeSubText)}>{lang === 'ar' ? 'جنيه' : txt.currency}</div>
                            </div>
                        </div>
                    </div>
                )}
                <Button
                    onClick={saveBill}
                    disabled={billItems.length === 0}
                    size="lg"
                    className={cn(
                        "w-full md:w-96 rounded-[20px] font-black text-lg py-5 transition-all duration-300 transform active:scale-[0.98]",
                        billItems.length > 0
                            ? "bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-700 hover:to-violet-600 shadow-xl shadow-violet-600/30 text-white"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 shadow-none"
                    )}
                >
                    {txt.saveBill}
                </Button>
            </div>

            {/* MODALS */}
            {(showMenuSelection || showDefaultConsumersModal || activeItemIdx !== null) && (
                <div className={cn("absolute inset-0 z-[100] flex items-end sm:items-center sm:justify-center p-0 sm:p-4 backdrop-blur-sm animate-fade-in", isDarkMode ? 'bg-black/80' : 'bg-slate-900/60')}>
                    <div className={cn("w-full sm:rounded-[32px] rounded-t-[32px] p-6 max-h-[85vh] flex flex-col shadow-2xl animate-slide-up", themeModalBg)}>
                        {showMenuSelection && (
                            <>
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className={cn("text-xl font-black flex items-center gap-2", themeText)}>{txt.selectFromMenu}</h3>
                                    <button onClick={() => setShowMenuSelection(false)} className={cn("p-2 rounded-full", themeSecondaryBtn)}><X size={20} /></button>
                                </div>
                                <div className="flex-1 overflow-auto space-y-6">
                                    {data.places.map(place => (
                                        <div key={place.id} className="space-y-2">
                                            <h4 className={cn("font-bold p-2 rounded-lg", isDarkMode ? 'text-slate-400 bg-slate-800' : 'text-slate-600 bg-slate-50')}>{place.name}</h4>
                                            <div className="grid grid-cols-1 gap-2">
                                                {place.items.map((item, idx) => {
                                                    const isSelected = selectedMenuItems.has(`${place.id}|${idx}`);
                                                    return (
                                                        <div key={idx} onClick={() => toggleMenuSelection(place.id, idx)} className={cn("flex justify-between items-center p-3 rounded-xl border transition cursor-pointer", isSelected ? 'border-violet-500 bg-violet-500/10' : themeCard)}>
                                                            <span className={cn("font-bold", themeText)}>{item.name}</span>
                                                            <div className="flex items-center gap-3">
                                                                <span className={cn("text-sm font-bold font-mono", themeSubText)}>{item.price}</span>
                                                                <div className={cn("w-6 h-6 rounded-full border-2 flex items-center justify-center transition", isSelected ? 'bg-violet-500 border-violet-500' : 'border-slate-300')}>
                                                                    {isSelected && <Check size={14} className="text-white" />}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                    {data.places.length === 0 && <div className={cn("text-center py-10", themeSubText)}>{txt.noMenus}</div>}
                                </div>
                                <div className={cn("pt-4 border-t mt-2 space-y-3", isDarkMode ? 'border-slate-700' : 'border-slate-100')}>
                                    <button onClick={addSelectedFromMenu} disabled={selectedMenuItems.size === 0} className="w-full bg-violet-600 disabled:bg-slate-400 text-white py-4 rounded-2xl font-bold text-lg shadow-lg flex items-center justify-center gap-2">
                                        <CheckSquare size={20} /> {txt.addSelected} ({selectedMenuItems.size})
                                    </button>
                                </div>
                            </>
                        )}
                        {showDefaultConsumersModal && (
                            <>
                                <div className="flex justify-between items-center mb-6">
                                    <div><div className={cn("text-xs font-bold mb-1", themeSubText)}>{txt.defaultSplitTitle}</div><h3 className={cn("text-xl font-black", themeText)}>{txt.splitQuestion}</h3></div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={toggleSelectAll} className={cn("text-xs font-bold px-3 py-1.5 rounded-lg border transition", defaultConsumers.length === activeUsers.length ? 'bg-violet-500 text-white border-violet-500' : 'text-violet-500 border-violet-500/30 hover:bg-violet-500/10')}>
                                            {txt.selectAll}
                                        </button>
                                        <button onClick={() => setShowDefaultConsumersModal(false)} className={cn("p-2 rounded-full", themeSecondaryBtn)}><X size={20} /></button>
                                    </div>
                                </div>
                                <div className="flex-1 overflow-auto space-y-2 mb-4">
                                    {activeUsers.map(u => {
                                        const isSelected = defaultConsumers.includes(u.id);
                                        return (
                                            <button key={u.id} onClick={() => toggleDefaultConsumer(u.id)} className={cn("w-full flex justify-between items-center p-3 rounded-xl border transition", isSelected ? 'bg-violet-500/10 border-violet-500' : themeCard)}>
                                                <span className={cn("font-bold", themeText)}>{u.name}</span>
                                                {isSelected && <Check size={18} className="text-violet-500" />}
                                            </button>
                                        );
                                    })}
                                </div>
                                <Button onClick={() => setShowDefaultConsumersModal(false)} size="lg" className="w-full rounded-2xl font-bold text-lg">{txt.done}</Button>
                            </>
                        )}
                        {activeItemIdx !== null && (
                            <>
                                <div className="flex justify-between items-center mb-6">
                                    <div><div className={cn("text-xs font-bold mb-1", themeSubText)}>{txt.editParticipants}</div><h3 className={cn("text-xl font-black", themeText)}>{billItems[activeItemIdx]?.name}</h3></div>
                                    <button onClick={() => setActiveItemIdx(null)} className={cn("p-2 rounded-full", themeSecondaryBtn)}><X size={20} /></button>
                                </div>
                                <div className="flex-1 overflow-auto space-y-2 mb-4">
                                    {activeUsers.map(u => {
                                        const isSelected = billItems[activeItemIdx].consumers.includes(u.id);
                                        return (
                                            <button key={u.id} onClick={() => toggleConsumerForActiveItem(u.id)} className={cn("w-full flex justify-between items-center p-3 rounded-xl border transition", isSelected ? 'bg-violet-500/10 border-violet-500' : themeCard)}>
                                                <span className={cn("font-bold", themeText)}>{u.name}</span>
                                                {isSelected && <Check size={18} className="text-violet-500" />}
                                            </button>
                                        );
                                    })}
                                </div>
                                <Button onClick={() => setActiveItemIdx(null)} size="lg" className="w-full rounded-2xl font-bold text-lg">{txt.done}</Button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
