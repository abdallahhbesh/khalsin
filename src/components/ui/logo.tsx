import React from 'react';
import { Language } from '@/core/types';

interface LogoProps {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
    lang?: Language;
}

export const Logo = ({ size = 'md', className = '', lang = 'ar' }: LogoProps) => {
    const containerClasses = {
        sm: 'h-9 px-3',
        md: 'h-12 px-4',
        lg: 'h-20 px-6',
        xl: 'h-28 px-10'
    };

    const textClasses = {
        sm: 'text-sm',
        md: 'text-lg',
        lg: 'text-3xl',
        xl: 'text-5xl'
    };

    return (
        <div className={`flex items-center justify-center font-black rounded-2xl bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-lg ${containerClasses[size]} ${className}`}>
            <div className={`flex items-center gap-0.5 ${textClasses[size]}`} style={{ fontFamily: 'Tahoma, Arial, sans-serif' }}>
                {lang === 'ar' ? (
                    <>
                        <span className="tracking-tighter opacity-90">خالـ</span>
                        <span className="text-violet-200">ـصين</span>
                    </>
                ) : (
                    <>
                        <span className="tracking-tight opacity-90">Khal</span>
                        <span className="text-violet-200">sin</span>
                    </>
                )}
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mb-2 ml-0.5 animate-pulse"></div>
            </div>
        </div>
    );
};
