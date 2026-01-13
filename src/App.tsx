import { useState, useEffect } from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { Welcome, Register } from '@/features/onboarding';
import { Dashboard } from '@/features/dashboard';
import { Friends } from '@/features/friends';
import { BillsList, CreateBill } from '@/features/bills';
import { PlacesList, CreatePlace } from '@/features/places';
import { Settlement } from '@/features/settlement';
import { ArrowRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { t } from '@/core/i18n';
import { cn } from '@/lib/utils';

type ViewState = 'dashboard' | 'bills' | 'create-bill' | 'settle' | 'friends' | 'places' | 'create-place';

const AppContent = () => {
    const { appState, isDarkMode, lang } = useApp();
    const [currentView, setCurrentView] = useState<ViewState>('dashboard');
    const txt = t[lang];

    // ENSURE: Always land on dashboard when entering app (new user or after logout)
    useEffect(() => {
        if (appState === 'app') {
            setCurrentView('dashboard');
        }
    }, [appState]);

    // Fixed Footer Action Logic
    const renderFooterAction = () => {
        // Hide during onboarding
        if (appState !== 'app') return null;

        if (currentView === 'dashboard') {
            return (
                <Button
                    onClick={() => setCurrentView('create-bill')}
                    size='lg'
                    className={cn("w-full md:w-96 rounded-[20px] font-black text-lg py-5 shadow-xl transition-all duration-300 transform active:scale-[0.98]", isDarkMode ? 'bg-violet-600 hover:bg-violet-700 text-white' : 'bg-slate-900 hover:bg-black text-white')}
                >
                    <div className="flex items-center gap-3">
                        <Plus size={24} className="bg-white/20 p-0.5 rounded-full" />
                        <div className="flex flex-col items-start leading-none">
                            <span className="text-sm opacity-80 font-normal">{txt.newBill}</span>
                            <span>{txt.addBill}</span>
                        </div>
                    </div>
                </Button>
            );
        }
        if (currentView === 'bills' || currentView === 'places') {
            return (
                <Button
                    onClick={() => setCurrentView(currentView === 'bills' ? 'create-bill' : 'create-place')}
                    size='lg'
                    className="w-full md:w-96 rounded-[20px] font-black text-lg py-5 shadow-xl bg-violet-600 hover:bg-violet-700 text-white gap-2"
                >
                    <Plus size={24} />
                    <span>{txt.new}</span>
                </Button>
            );
        }
        return null;
    };

    const renderContent = () => {
        // Handle Onboarding States
        if (appState === 'welcome') return <Welcome />;
        if (appState === 'register') return <Register />;

        // Handle Main App Views
        switch (currentView) {
            case 'dashboard': return <Dashboard onNavigate={setCurrentView} />;
            case 'bills': return <BillsList />;
            case 'create-bill': return <CreateBill onDone={() => setCurrentView('dashboard')} />;
            case 'friends': return <Friends />;
            case 'places': return <PlacesList />;
            case 'create-place': return <CreatePlace onDone={() => setCurrentView('places')} />;
            case 'settle': return <Settlement />;
            default: return <Dashboard onNavigate={setCurrentView} />;
        }
    };

    return (
        <MainLayout footerAction={renderFooterAction()}>
            {/* Back Button for non-dashboard views (hide during onboarding) */}
            {appState === 'app' && currentView !== 'dashboard' && (
                <div className="mb-4">
                    <button onClick={() => setCurrentView('dashboard')} className={cn("p-2 rounded-full transition flex items-center gap-2", isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500')}>
                        <div className={lang === 'ar' ? '' : 'rotate-180'}><ArrowRight size={22} /></div>
                        <span className="text-sm font-bold">{txt.back}</span>
                    </button>
                </div>
            )}

            {renderContent()}
        </MainLayout>
    );
};

export default function App() {
    return (
        <AppProvider>
            <AppContent />
        </AppProvider>
    );
}
