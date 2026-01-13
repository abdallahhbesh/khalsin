import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/core/i18n';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Place, Item } from '@/core/types';

interface CreatePlaceProps {
    onDone: () => void;
}

export const CreatePlace = ({ onDone }: CreatePlaceProps) => {
    const { setData, lang, isDarkMode } = useApp();
    const txt = t[lang];
    const [newPlaceName, setNewPlaceName] = useState('');
    const [newPlaceItems, setNewPlaceItems] = useState<{ name: string, price: string }[]>([{ name: '', price: '' }]);

    const handleAddPlaceRow = () => setNewPlaceItems([...newPlaceItems, { name: '', price: '' }]);

    const savePlace = () => {
        if (!newPlaceName.trim()) return;
        const validItems: Item[] = newPlaceItems
            .filter(i => i.name.trim() && !isNaN(parseFloat(i.price)))
            .map(i => ({ name: i.name, price: parseFloat(i.price) }));

        if (validItems.length === 0) return alert(txt.alertItem);

        const newPlace: Place = { id: Date.now(), name: newPlaceName, items: validItems };
        setData(prev => ({ ...prev, places: [...prev.places, newPlace] }));
        onDone();
    };

    const themeText = isDarkMode ? 'text-slate-100' : 'text-slate-800';
    const themeInput = isDarkMode ? 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500' : 'bg-white border-slate-200 text-slate-800';

    return (
        <div className="animate-fade-in space-y-6 pb-20 h-full overflow-y-auto scrollbar-none pr-1">
            <div className="bg-orange-500/10 p-5 rounded-[24px] border border-orange-500/20">
                <label className="block text-xs font-bold text-orange-600 mb-2 uppercase">{txt.placeName}</label>
                <Input
                    value={newPlaceName}
                    onChange={e => setNewPlaceName(e.target.value)}
                    className={cn("w-full rounded-xl px-4 py-3 font-bold outline-none h-auto", themeInput)}
                    placeholder={txt.placePlaceholder}
                />
            </div>
            <div className="space-y-3">
                <h3 className={cn("font-bold px-1", themeText)}>{txt.items}</h3>
                {newPlaceItems.map((item, idx) => (
                    <div key={idx} className="flex gap-2">
                        <Input
                            placeholder={txt.item}
                            value={item.name}
                            onChange={e => { const list = [...newPlaceItems]; list[idx].name = e.target.value; setNewPlaceItems(list); }}
                            className={cn("flex-[2] border rounded-xl px-4 py-3 font-medium outline-none h-auto", themeInput)}
                        />
                        <Input
                            placeholder={txt.price}
                            type="number"
                            value={item.price}
                            onChange={e => { const list = [...newPlaceItems]; list[idx].price = e.target.value; setNewPlaceItems(list); }}
                            className={cn("flex-1 border rounded-xl px-4 py-3 font-medium outline-none h-auto", themeInput)}
                        />
                    </div>
                ))}
                <Button onClick={handleAddPlaceRow} variant="secondary" className="w-full font-bold py-3 rounded-xl flex items-center justify-center gap-2 h-auto"><Plus size={18} /> {txt.anotherItem}</Button>
            </div>
            <Button onClick={savePlace} disabled={!newPlaceName.trim() || newPlaceItems.every(i => !i.name.trim())} size="lg" className="w-full rounded-2xl font-bold text-lg">{txt.saveMenu}</Button>
        </div>
    );
};
