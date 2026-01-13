export interface User {
    id: number;
    name: string;
    isActive?: boolean;
}

export interface Item {
    name: string;
    price: number;
}

export interface Place {
    id: number;
    name: string;
    items: Item[];
}

export interface BillItem {
    id: number;
    name: string;
    price: number;
    consumers: number[];
}

export interface Bill {
    id: number;
    desc: string;
    payer: number;
    tax: number;
    items: BillItem[];
    timestamp: number;
}

export interface Payment {
    id: number;
    from: number;
    to: number;
    amount: number;
    timestamp: number;
}

export interface AppData {
    users: User[];
    places: Place[];
    bills: Bill[];
    payments: Payment[];
}

export type Language = 'ar' | 'en';
