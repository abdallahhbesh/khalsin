export const formatMoney = (amount: number, lang: 'ar' | 'en') => {
    return amount.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
};
