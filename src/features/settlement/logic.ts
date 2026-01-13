import { AppData } from '@/core/types';

export const calculateSettlement = (data: AppData) => {
    // FILTER: Only include active users in calculations (exclude absent friends)
    const activeUsers = data.users.filter(u => u.isActive !== false);
    const activeUserIds = new Set(activeUsers.map(u => u.id));

    const balances: Record<number, number> = {};
    activeUsers.forEach(u => balances[u.id] = 0);

    data.bills.forEach(bill => {
        // Skip bills where payer is inactive
        if (!activeUserIds.has(bill.payer)) return;

        const taxMul = 1 + (bill.tax / 100);
        let billTotalPaid = 0;
        bill.items.forEach(item => {
            const itemCost = item.price * taxMul;
            // Filter consumers to only active users
            const activeConsumers = item.consumers.filter(uid => activeUserIds.has(uid));
            if (activeConsumers.length > 0) {
                billTotalPaid += itemCost;
                const split = itemCost / activeConsumers.length;
                activeConsumers.forEach(uid => {
                    if (balances[uid] !== undefined) balances[uid] -= split;
                });
            }
        });
        if (balances[bill.payer] !== undefined) balances[bill.payer] += billTotalPaid;
    });

    data.payments.forEach(p => {
        // Only process payments between active users
        if (activeUserIds.has(p.from) && activeUserIds.has(p.to)) {
            if (balances[p.from] !== undefined) balances[p.from] += p.amount;
            if (balances[p.to] !== undefined) balances[p.to] -= p.amount;
        }
    });

    const debtors: { id: number, val: number }[] = [];
    const creditors: { id: number, val: number }[] = [];
    Object.entries(balances).forEach(([uid, val]) => {
        if (val < -0.1) debtors.push({ id: Number(uid), val });
        if (val > 0.1) creditors.push({ id: Number(uid), val });
    });

    debtors.sort((a, b) => a.val - b.val);
    creditors.sort((a, b) => b.val - a.val);

    const transactions = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
        const debt = debtors[i];
        const cred = creditors[j];
        const amount = Math.min(Math.abs(debt.val), cred.val);
        transactions.push({ from: debt.id, to: cred.id, amount });
        debt.val += amount;
        cred.val -= amount;
        if (Math.abs(debt.val) < 0.1) i++;
        if (cred.val < 0.1) j++;
    }

    const detailedBills = data.bills.slice().reverse().map(bill => {
        // Skip bills where payer is inactive
        if (!activeUserIds.has(bill.payer)) return null;

        const billDebts: Record<number, number> = {};
        const taxMul = 1 + (bill.tax / 100);
        bill.items.forEach(item => {
            const itemCost = item.price * taxMul;
            // Filter consumers to only active users
            const activeConsumers = item.consumers.filter(uid => activeUserIds.has(uid));
            if (activeConsumers.length > 0) {
                const split = itemCost / activeConsumers.length;
                activeConsumers.forEach(uid => {
                    if (uid !== bill.payer) {
                        billDebts[uid] = (billDebts[uid] || 0) + split;
                    }
                });
            }
        });
        return {
            ...bill,
            debts: Object.entries(billDebts).map(([uid, amount]) => ({ from: Number(uid), to: bill.payer, amount }))
        };
    }).filter((b): b is NonNullable<typeof b> => b !== null && b.debts.length > 0);

    return { balances, transactions, detailedBills };
};
