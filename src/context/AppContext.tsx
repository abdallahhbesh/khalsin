import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppData, Language, User, Place, Bill, Payment } from '@/core/types';

interface AppContextType {
    data: AppData;
    setData: React.Dispatch<React.SetStateAction<AppData>>;
    ownerName: string;
    setOwnerName: (name: string) => void;
    isDarkMode: boolean;
    toggleTheme: () => void;
    lang: Language;
    toggleLang: () => void;
    appState: 'welcome' | 'register' | 'app';
    setAppState: (state: 'welcome' | 'register' | 'app') => void;
    logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
    const [appState, setAppState] = useState<'welcome' | 'register' | 'app'>('welcome');
    const [ownerName, setOwnerName] = useState('');

    // Settings State
    const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('shella_theme') === 'dark');
    const [lang, setLang] = useState<Language>(() => (localStorage.getItem('shella_lang') as Language) || 'ar');

    // --- App Data State ---
    const [data, setData] = useState<AppData>(() => {
        const saved = localStorage.getItem('shella_react_v14');
        return saved ? JSON.parse(saved) : { users: [], places: [], bills: [], payments: [] };
    });

    // --- Initial Check ---
    useEffect(() => {
        const savedOwner = localStorage.getItem('shella_owner_name');
        if (savedOwner) {
            setOwnerName(savedOwner);
            setAppState('app');
        }
    }, []);

    // --- Effects ---
    useEffect(() => { localStorage.setItem('shella_react_v14', JSON.stringify(data)); }, [data]);
    useEffect(() => { localStorage.setItem('shella_theme', isDarkMode ? 'dark' : 'light'); }, [isDarkMode]);
    useEffect(() => { localStorage.setItem('shella_lang', lang); }, [lang]);
    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDarkMode]);


    const toggleTheme = () => setIsDarkMode(!isDarkMode);
    const toggleLang = () => setLang(prev => prev === 'ar' ? 'en' : 'ar');

    const logout = () => {
        // Clear owner name from localStorage
        localStorage.removeItem('shella_owner_name');
        // Clear ALL app data for fresh start with new user
        localStorage.removeItem('shella_react_v14');
        // Reset state
        setOwnerName('');
        setData({ users: [], places: [], bills: [], payments: [] });
        setAppState('welcome');
    };

    return (
        <AppContext.Provider value={{
            data, setData,
            ownerName, setOwnerName,
            isDarkMode, toggleTheme,
            lang, toggleLang,
            appState, setAppState,
            logout
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
