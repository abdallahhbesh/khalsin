import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/core/i18n';
import { Plus, UserCheck, UserX, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User } from '@/core/types';

export const Friends = () => {
    const { data, setData, lang, isDarkMode, ownerName } = useApp();
    const txt = t[lang];
    const [userBuffer, setUserBuffer] = useState('');

    const addUsers = () => {
        if (!userBuffer.trim()) return;
        const names = userBuffer.split(/[\n,،.]+/).map(n => n.trim()).filter(n => n);
        const newUsers: User[] = [];
        names.forEach(n => {
            if (!data.users.some(u => u.name === n)) {
                newUsers.push({ id: Date.now() + Math.random(), name: n, isActive: true });
            }
        });
        if (newUsers.length > 0) {
            setData(prev => ({ ...prev, users: [...prev.users, ...newUsers] }));
            setUserBuffer('');
        }
    };

    const deleteUser = (id: number) => {
        const user = data.users.find(u => u.id === id);
        if (!user) return;

        // PROTECTION 1: Prevent deleting the owner/host
        if (user.name === ownerName) {
            alert(lang === 'ar' ? 'لا يمكن حذف المضيف/المدير' : 'Cannot delete the host/admin');
            return;
        }

        // PROTECTION 2: Check if user is referenced in any bill
        const isInBills = data.bills.some(bill =>
            bill.payer === id ||
            bill.items.some(item => item.consumers.includes(id))
        );

        if (isInBills) {
            alert(lang === 'ar'
                ? 'لا يمكن حذف هذا المستخدم لأنه مسجل في فاتورة. قم بالتصفية أولاً.'
                : 'Cannot delete this user as they are referenced in bills. Please settle first.');
            return;
        }

        // If all checks pass, proceed with deletion
        if (window.confirm(txt.confirmDeleteUser)) {
            setData(prev => ({ ...prev, users: prev.users.filter(u => u.id !== id) }));
        }
    };

    const toggleUserActive = (id: number) => {
        setData(prev => ({
            ...prev,
            users: prev.users.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u)
        }));
    };

    const themeText = isDarkMode ? 'text-slate-100' : 'text-slate-800';
    const themeSubText = isDarkMode ? 'text-slate-400' : 'text-slate-500';
    const themeCard = isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';

    return (
        <div className="animate-fade-in space-y-6 pb-20 h-full overflow-y-auto scrollbar-none pr-1">
            <div className={cn("p-2 rounded-[20px] shadow-sm border flex gap-2", themeCard)}>
                <Input
                    value={userBuffer}
                    onChange={e => setUserBuffer(e.target.value)}
                    placeholder={txt.friendPlaceholder}
                    className={cn("flex-1 bg-transparent px-4 font-bold outline-none border-none shadow-none h-12", isDarkMode ? 'text-white' : 'text-slate-800')}
                    onKeyDown={e => e.key === 'Enter' && addUsers()}
                />
                <Button onClick={addUsers} disabled={!userBuffer.trim()} size="icon" className="w-12 h-12 rounded-2xl shadow-lg shadow-violet-500/30 bg-violet-600 hover:bg-violet-700"><Plus /></Button>
            </div>
            <div className="space-y-3">
                {data.users.length === 0 && <p className={cn("text-center py-10", themeSubText)}>{txt.noFriends}</p>}
                {data.users.map(u => (
                    <div key={u.id} className={cn("p-4 rounded-2xl border flex justify-between items-center shadow-sm transition", u.isActive !== false ? themeCard : `opacity-60 ${isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-slate-50'}`)}>
                        <div className="flex items-center gap-4"><div className={cn("w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm", u.isActive !== false ? 'bg-violet-500/10 text-violet-500' : 'bg-slate-200 text-slate-500')}>{u.name.charAt(0)}</div><span className={cn("font-bold text-lg", u.isActive !== false ? themeText : 'text-slate-400 line-through')}>{u.name}</span></div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => toggleUserActive(u.id)} className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition", u.isActive !== false ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : `text-slate-500 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-300'}`)}>{u.isActive !== false ? <><UserCheck size={14} /> {txt.presentStatus}</> : <><UserX size={14} /> {txt.absentStatus}</>}</button>
                            <button onClick={() => deleteUser(u.id)} className="text-slate-400 hover:text-red-500 p-2 rounded-lg"><Trash2 size={18} /></button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
