export const links = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    { id: 'inventory', label: 'Inventory', icon: 'box' },
    { id: 'pos', label: 'Point of Sale', short: 'POS', icon: 'receipt' },
    { id: 'credit', label: 'Customer Credit', short: 'Credit', icon: 'credit' },
    { id: 'history', label: 'Sales History', icon: 'history' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
];
export const viewTitle = id => links.find(item => item.id === id)?.label ?? 'Dashboard';
