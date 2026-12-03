import { useEffect, useRef, useState } from 'react';
import { createSeedData } from './data/seedData.js';
import { getDashboardStats, loadStore, saveStore, loadPreferences, savePreferences, saveProduct, applyStockIn, processCheckout, recordCreditPayment, saveCustomer } from './utils/store.js';
import { localDateISO, wholeNumber } from './utils/formatters.js';
import { Button, FeedbackBanner } from './components/UI.jsx';
import { Sidebar, Navbar, BottomNav, NavigationMenu } from './components/Navigation.jsx';
import Modal from './components/Modal.jsx';
import ProductForm from './components/ProductForm.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Inventory from './pages/Inventory.jsx';
import Settings from './pages/Settings.jsx';
import SalesPos from './pages/SalesPos.jsx';
import CustomerCredit from './pages/CustomerCredit.jsx';
import SalesHistory from './pages/SalesHistory.jsx';
import { StockInForm, CustomerForm, PaymentForm } from './components/TransactionForms.jsx';
import Receipt from './components/Receipt.jsx';
const emptyFilters = () => ({ query: '', category: 'All', status: 'All' });
function App() {
    const [initial] = useState(() => loadStore());
    const [initialPreferences] = useState(() => loadPreferences());
    const [store, setStore] = useState(initial.store);
    const [prefs, setPrefs] = useState(initialPreferences.prefs);
    const [activeView, setActiveView] = useState('landing');
    const [filters, setFilters] = useState(emptyFilters);
    const [modal, setModal] = useState(null);
    const [cart, setCart] = useState([]);
    const [quantityDrafts, setQuantityDrafts] = useState({});
    const [discount, setDiscount] = useState('0');
    const [payment, setPayment] = useState('Cash');
    const [customerId, setCustomerId] = useState('');
    const checkoutLock = useRef(false);
    const [message, setMessage] = useState('');
    const [loadWarning, setLoadWarning] = useState(initial.warning);
    const [prefsLoadWarning, setPrefsLoadWarning] = useState(initialPreferences.warning);
    const [saveWarning, setSaveWarning] = useState('');
    const [prefsWarning, setPrefsWarning] = useState('');
    const [today, setToday] = useState(() => localDateISO());
    const mainRef = useRef(null);
    const posSearchRef = useRef(null);
    const previousView = useRef(activeView);
    useEffect(() => { document.documentElement.classList.toggle('dark', prefs.isDark); document.documentElement.style.colorScheme = prefs.isDark ? 'dark' : 'light'; document.querySelector('meta[name="theme-color"]')?.setAttribute('content', prefs.isDark ? '#27312d' : '#176b4d'); }, [prefs.isDark]);
    useEffect(() => { const update = () => setToday(localDateISO()); const timer = window.setInterval(update, 30000); window.addEventListener('focus', update); return () => { window.clearInterval(timer); window.removeEventListener('focus', update); }; }, []);
    useEffect(() => { if (previousView.current !== activeView) {
        previousView.current = activeView;
        window.scrollTo({ top: 0 });
        mainRef.current?.focus();
    } }, [activeView]);
    const stats = getDashboardStats(store, today);
    // Write only after explicit user actions. Do not overwrite unreadable storage on mount.
    const commitStore = nextStore => {
        const result = saveStore(nextStore);
        setStore(nextStore);
        setSaveWarning(result.ok ? '' : result.warning);
        if (result.ok) setLoadWarning('');
        return result;
    };
    const commitPrefs = nextPrefs => {
        const result = savePreferences(nextPrefs);
        setPrefs(nextPrefs);
        setPrefsWarning(result.ok ? '' : result.warning);
        if (result.ok) setPrefsLoadWarning('');
        return result;
    };
    const toggleDark = () => commitPrefs({ ...prefs, isDark: !prefs.isDark });
    const toggleView = () => commitPrefs({ ...prefs, isSimpleView: !prefs.isSimpleView });
    const navigate = view => { setModal(null); setActiveView(view); };
    const openProduct = productId => setModal({ type: 'product', productId });
    const openStockIn = productId => setModal({ type: 'stock', productId });
    const closeModal = () => setModal(null);
    const save = values => { const result = saveProduct(store, { ...values, id: values.productId ?? crypto.randomUUID() }); if (result.ok) {
        commitStore(result.nextStore);
        setMessage(`${result.product.name} ${values.productId ? 'updated' : 'added'}.`);
        closeModal();
    } return result; };
    // Keep invalid quantity drafts visible without changing the last valid cart quantity.
    const checkoutCart = cart.map(item => ({ ...item, qty: quantityDrafts[item.productId] ?? item.qty }));
    const clearDraft = id => setQuantityDrafts(prev => { const next = { ...prev }; delete next[id]; return next; });
    const addToCart = id => {
        const product = store.products.find(p => p.id === id);
        if (!product || product.qty === 0) return;
        checkoutLock.current = false;
        clearDraft(id);
        setCart(prev => { const current = prev.find(item => item.productId === id); return current ? prev.map(item => item.productId === id ? { ...item, qty: Math.min(product.qty, item.qty + 1) } : item) : [...prev, { productId: id, qty: 1 }]; });
    };
    const changeQuantity = (id, value) => {
        try {
            const qty = wholeNumber(value, 'Cart quantity', 1);
            if (qty > (store.products.find(p => p.id === id)?.qty ?? 0)) throw new Error('Insufficient stock');
            setCart(prev => prev.map(item => item.productId === id ? { ...item, qty } : item));
            clearDraft(id);
        } catch { setQuantityDrafts(prev => ({ ...prev, [id]: value })); }
    };
    const removeFromCart = id => { setCart(prev => prev.filter(item => item.productId !== id)); clearDraft(id); };
    const clearCart = () => { setCart([]); setQuantityDrafts({}); setDiscount('0'); setPayment('Cash'); setCustomerId(''); };
    const finishTransaction = (result, success) => {
        if (!result.ok) return result;
        commitStore(result.nextStore);
        setMessage(success(result));
        closeModal();
        return result;
    };
    const stockIn = values => {
        const result = finishTransaction(applyStockIn(store, { ...values, date: new Date().toISOString() }), r => `${r.product.name} restocked. ${r.product.qty} available.`);
        // A formerly excessive quantity can become valid after a restock.
        if (result.ok && quantityDrafts[values.productId] !== undefined) {
            try {
                const qty = wholeNumber(quantityDrafts[values.productId], 'Cart quantity', 1);
                if (qty <= result.product.qty) {
                    setCart(prev => prev.map(item => item.productId === values.productId ? { ...item, qty } : item));
                    clearDraft(values.productId);
                }
            } catch { /* Keep invalid input visible for correction. */ }
        }
        return result;
    };
    const customerSave = values => finishTransaction(saveCustomer(store, { ...values, id: values.customerId ?? values.id }), r => `${r.customer.name} ${values.customerId ? 'updated' : 'added'}.`);
    const creditPayment = values => finishTransaction(recordCreditPayment(store, { ...values, date: new Date().toISOString() }), r => r.customer.creditBalance === 0 ? `${r.customer.name}'s credit cycle is fully paid.` : `Payment recorded for ${r.customer.name}.`);
    const checkout = () => {
        if (checkoutLock.current) return { ok: true, ignored: true };
        const result = processCheckout(store, { id: `S-${crypto.randomUUID()}`, date: new Date().toISOString(), cart: checkoutCart, discount, payment, customerId });
        if (!result.ok) return result;
        checkoutLock.current = true;
        commitStore(result.nextStore);
        clearCart();
        setMessage(payment === 'Credit' ? 'Demo credit sale recorded. Stock and credit balance updated.' : 'Demo sale recorded. Stock updated.');
        setModal({ type: 'receipt', saleId: result.sale.id, fromCheckout: true });
        return result;
    };
    const openCreditSale = () => { setPayment('Credit'); navigate('pos'); };
    const reset = () => { commitStore(createSeedData()); clearCart(); checkoutLock.current = false; setFilters(emptyFilters()); closeModal(); setMessage('Sample store records restored. Display preferences kept.'); };
    const attention = () => { setFilters({ ...emptyFilters(), status: 'Needs Attention' }); navigate('inventory'); };
    const warningContent = <>
      {loadWarning && <FeedbackBanner tone="error" onDismiss={() => setLoadWarning('')}>
        {loadWarning}
      </FeedbackBanner>}
      {prefsLoadWarning && <FeedbackBanner tone="error" onDismiss={() => setPrefsLoadWarning('')}>
        {prefsLoadWarning}
      </FeedbackBanner>}
      {saveWarning && <FeedbackBanner tone="error">
        {saveWarning}
      </FeedbackBanner>}
      {prefsWarning && <FeedbackBanner tone="error">
        {prefsWarning}
      </FeedbackBanner>}
    </>;
    if (activeView === 'landing')
        return <>
      {(loadWarning || prefsLoadWarning || saveWarning || prefsWarning) && <div className="mx-auto max-w-[1220px] space-y-2 px-4 pt-3">
        {warningContent}
      </div>}
      <Landing onExplore={() => navigate('dashboard')} isDark={prefs.isDark} onToggleDark={toggleDark} stats={stats} products={store.products}/>
    </>;
    return <div className="min-h-screen bg-app-background text-app-text dark:bg-night-background dark:text-night-text"><a href="#workspace-main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-control focus:bg-brand-primary focus:p-3 focus:text-white">Skip to content</a><Sidebar activeView={activeView} onNavigate={navigate} onHome={() => navigate('landing')}/><div className="min-w-0 min-[861px]:ml-[270px]">
        <Navbar activeView={activeView} isDark={prefs.isDark} onToggleDark={toggleDark} onNavigate={navigate} onOpenMenu={() => setModal({ type: 'menu' })}/>
        <main id="workspace-main" ref={mainRef} tabIndex={-1} className="mx-auto min-w-0 max-w-[1500px] space-y-4 px-3 pt-4 pb-24 focus:outline-none sm:px-6 sm:pt-6 min-[861px]:pb-8"><FeedbackBanner><strong>Demo workspace.</strong> Sample products, sales and customer records are preloaded. Do not enter real sensitive information.</FeedbackBanner>{warningContent}{message && <FeedbackBanner tone={saveWarning ? 'info' : 'success'} onDismiss={() => setMessage('')}>
            {message}
            {saveWarning ? ' Changes are in memory only.' : ''}
          </FeedbackBanner>}
    {activeView === 'dashboard' && <Dashboard store={store} stats={stats} today={today} isSimpleView={prefs.isSimpleView} onToggleView={toggleView} onAdd={() => openProduct()} onNavigate={navigate} onStockIn={() => openStockIn()} onAttention={attention}/>}
    {activeView === 'inventory' && <Inventory products={store.products} filters={filters} onFilters={setFilters} isSimpleView={prefs.isSimpleView} onToggleView={toggleView} onAdd={() => openProduct()} onEdit={openProduct} onStockIn={openStockIn}/>}
    {activeView === 'settings' && <Settings prefs={prefs} onToggleDark={toggleDark} onToggleView={toggleView} onReset={() => setModal({ type: 'reset' })}/>}
    {activeView === 'pos' && <SalesPos searchRef={posSearchRef} products={store.products} customers={store.customers} cart={cart} quantityDrafts={quantityDrafts} onAdd={addToCart} onQuantity={changeQuantity} onRemove={removeFromCart} onClear={clearCart} onCheckout={checkout} discount={discount} onDiscount={setDiscount} payment={payment} onPayment={setPayment} customerId={customerId} onCustomer={setCustomerId}/>}
    {activeView === 'credit' && <CustomerCredit customers={store.customers} history={store.creditHistory} stats={stats} today={today} onAdd={() => setModal({ type: 'customer' })} onEdit={id => setModal({ type: 'customer', customerId: id })} onPayment={id => setModal({ type: 'payment', customerId: id })} onSale={openCreditSale}/>}
    {activeView === 'history' && <SalesHistory sales={store.sales} stockIns={store.stockIns} today={today} onReceipt={id => setModal({ type: 'receipt', saleId: id })} onSale={() => navigate('pos')} onStockIn={() => openStockIn()}/>}
    <footer className="pt-3 text-center text-xs text-app-muted dark:text-night-muted">TindaTrack · WEBPROG Activity 6 · Railee Lime A. Policarpio</footer></main>
      </div><BottomNav activeView={activeView} onNavigate={navigate} onOpenMenu={() => setModal({ type: 'menu' })}/>
    {modal?.type === 'menu' && <NavigationMenu activeView={activeView} onNavigate={navigate} onHome={() => navigate('landing')} onClose={closeModal}/>}
    {modal?.type === 'product' && <Modal title={modal.productId ? 'Edit product' : 'Add product'} onClose={closeModal}>
        <ProductForm key={modal.productId ?? 'new'} product={store.products.find(p => p.id === modal.productId)} onSave={save} onClose={closeModal}/>
      </Modal>}
    {modal?.type === 'stock' && <Modal title="Stock-in" onClose={closeModal}><StockInForm key={modal.productId ?? 'new-stock'} products={store.products} productId={modal.productId} onSave={stockIn} onClose={closeModal}/></Modal>}
    {modal?.type === 'customer' && <Modal title={modal.customerId ? 'Edit customer' : 'Add customer'} onClose={closeModal}><CustomerForm key={modal.customerId ?? 'new-customer'} customer={store.customers.find(c => c.id === modal.customerId)} onSave={customerSave} onClose={closeModal}/></Modal>}
    {modal?.type === 'payment' && <Modal title="Record credit payment" onClose={closeModal} fallbackFocusRef={mainRef}><PaymentForm key={modal.customerId} customer={store.customers.find(c => c.id === modal.customerId)} onSave={creditPayment} onClose={closeModal}/></Modal>}
    {modal?.type === 'receipt' && <Modal title="Sales receipt" onClose={closeModal} requireExplicitDismissal={modal.fromCheckout} fallbackFocusRef={modal.fromCheckout ? posSearchRef : mainRef}><Receipt saveWarning={saveWarning} sale={store.sales.find(s => s.id === modal.saleId)} onClose={closeModal} onHistory={activeView === 'history' ? undefined : () => navigate('history')}/></Modal>}
    {modal?.type === 'reset' && <Modal title="Reset demo data?" onClose={closeModal}>
        <p className="text-sm text-app-muted dark:text-night-muted">Your changes to this demo's business records will be replaced by the original sample data. This cannot be undone. Light/dark mode and Simple View preferences will be kept.</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={closeModal}>Cancel</Button>
          <Button variant="danger" onClick={reset}>Reset Demo Data</Button>
        </div>
      </Modal>}
  </div>;
}
export default App;
