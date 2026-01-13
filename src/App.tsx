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

    // Floating Action Button Logic
    const renderFloatingAction = () => {
        // Hide FAB during onboarding
        if (appState !== 'app') return null;

        if (currentView === 'dashboard') {
            return (
                <Button
                    onClick={() => setCurrentView('create-bill')}
                    className={cn("rounded-full shadow-2xl h-auto px-5 py-4 border-[3px] gap-3 transition-transform hover:scale-105 active:scale-95", isDarkMode ? 'bg-slate-800 text-white border-slate-700 hover:bg-slate-700' : 'bg-slate-900 text-white border-slate-50 hover:bg-black')}
                >
                    <div className="bg-violet-500 p-2 rounded-full"><Plus size={24} /></div>
                    <div className="flex flex-col items-start"><span className="font-bold text-lg leading-none">{txt.addBill}</span><span className="text-[10px] opacity-70 font-medium">{txt.newBill}</span></div>
                </Button>
            );
        }
        if (currentView === 'bills' || currentView === 'places') {
            return (
                <Button
                    onClick={() => setCurrentView(currentView === 'bills' ? 'create-bill' : 'create-place')}
                    className="w-40 md:w-40 lg:w-40 h-auto p-4 rounded-2xl shadow-xl bg-violet-600 hover:bg-violet-700 text-white gap-2 flex items-center justify-center self-start absolute bottom-6 left-6"
                >
                    <Plus size={24} />
                    <span className="font-bold">{txt.new}</span>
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
        <MainLayout floatingAction={renderFloatingAction()}>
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
