import { useEffect, useRef, useState } from 'react';
import { createSeedData } from './data/seedData.js';
import { getDashboardStats, loadStore, saveStore, loadPreferences, savePreferences, saveProduct } from './utils/store.js';
import { localDateISO } from './utils/formatters.js';
import { Button, EmptyState, FeedbackBanner, PageHeading } from './components/UI.jsx';
import { Sidebar, Navbar, BottomNav, NavigationMenu } from './components/Navigation.jsx';
import { viewTitle } from './utils/navigation.js';
import Modal from './components/Modal.jsx';
import ProductForm from './components/ProductForm.jsx';
import Landing from './pages/Landing.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Inventory from './pages/Inventory.jsx';
import Settings from './pages/Settings.jsx';
const emptyFilters = () => ({ query: '', category: 'All', status: 'All' });
const pendingViews = { pos: 'Checkout, cart and payment interactions will be connected in the next development checkpoint.', credit: 'Customer credit, payments and borrowing history will be connected in the next development checkpoint.', history: 'Detailed sales history and receipt viewing will be connected in the next development checkpoint.', stock: 'Stock-in forms and purchase records will be connected in the next development checkpoint.' };
function App() {
    const [initial] = useState(() => loadStore());
    const [initialPreferences] = useState(() => loadPreferences());
    const [store, setStore] = useState(initial.store);
    const [prefs, setPrefs] = useState(initialPreferences.prefs);
    const [activeView, setActiveView] = useState('landing');
    const [filters, setFilters] = useState(emptyFilters);
    const [modal, setModal] = useState(null);
    const [message, setMessage] = useState('');
    const [loadWarning, setLoadWarning] = useState(initial.warning);
    const [prefsLoadWarning, setPrefsLoadWarning] = useState(initialPreferences.warning);
    const [saveWarning, setSaveWarning] = useState('');
    const [prefsWarning, setPrefsWarning] = useState('');
    const [today, setToday] = useState(() => localDateISO());
    const mainRef = useRef(null);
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
    const reset = () => { commitStore(createSeedData()); setFilters(emptyFilters()); closeModal(); setMessage('Sample store records restored. Display preferences kept.'); };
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
    {pendingViews[activeView] && <div className="space-y-4">
            <PageHeading title={viewTitle(activeView)} description="Transaction workspace"/>
            <EmptyState title="Coming in the next checkpoint" description={pendingViews[activeView]}>
              <Button onClick={() => navigate('dashboard')}>Back to dashboard</Button>
            </EmptyState>
          </div>}
    <footer className="pt-3 text-center text-xs text-app-muted dark:text-night-muted">TindaTrack · WEBPROG Activity 6 · Railee Lime A. Policarpio</footer></main>
      </div><BottomNav activeView={activeView} onNavigate={navigate} onOpenMenu={() => setModal({ type: 'menu' })}/>
    {modal?.type === 'menu' && <NavigationMenu activeView={activeView} onNavigate={navigate} onHome={() => navigate('landing')} onClose={closeModal}/>}
    {modal?.type === 'product' && <Modal title={modal.productId ? 'Edit product' : 'Add product'} onClose={closeModal}>
        <ProductForm key={modal.productId ?? 'new'} product={store.products.find(p => p.id === modal.productId)} onSave={save} onClose={closeModal}/>
      </Modal>}
    {modal?.type === 'stock' && <Modal title="Stock-in" onClose={closeModal}>
        <p className="text-sm text-app-muted dark:text-night-muted">
          {modal.productId ? `${store.products.find(p => p.id === modal.productId)?.name}: ` : ''}
          {pendingViews.stock}
        </p>
        <Button onClick={closeModal} className="mt-4">Close</Button>
      </Modal>}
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
