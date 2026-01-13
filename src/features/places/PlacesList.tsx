
import { useApp } from '@/context/AppContext';
import { t } from '@/core/i18n';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export const PlacesList = () => {
    const { data, setData, lang, isDarkMode } = useApp();
    const txt = t[lang];

    const deletePlace = (id: number) => {
        if (window.confirm(txt.confirmDeletePlace)) {
            setData(prev => ({ ...prev, places: prev.places.filter(p => p.id !== id) }));
        }
    };

    const themeText = isDarkMode ? 'text-slate-100' : 'text-slate-800';
    const themeSubText = isDarkMode ? 'text-slate-400' : 'text-slate-500';
    const themeCard = isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100';

    if (data.places.length === 0) {
        return <div className={cn("text-center py-20", themeSubText)}>{txt.noMenus}</div>;
    }

    return (
        <div className="animate-fade-in space-y-4 pb-24 h-full overflow-y-auto scrollbar-none pr-1">
            {data.places.map(p => (
                <div key={p.id} className={cn("border rounded-2xl p-5 shadow-sm", themeCard)}>
                    <div className="flex justify-between items-center mb-3">
                        <h4 className={cn("font-bold text-lg", themeText)}>{p.name}</h4>
                        <button onClick={() => deletePlace(p.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={18} /></button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {p.items.map((i, idx) => (
                            <span key={idx} className="text-sm bg-orange-500/10 text-orange-600 px-3 py-1.5 rounded-lg border border-orange-500/20 font-medium">
                                {i.name} <span className="opacity-50 mx-1">|</span> <b className="font-mono">{i.price}</b>
                            </span>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};
