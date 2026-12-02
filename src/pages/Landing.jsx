import Icon from '../components/Icon.jsx';
import { Brand, Button, Panel, StatusBadge } from '../components/UI.jsx';
import { formatMoney } from '../utils/formatters.js';
import { productImage } from '../utils/productArt.js';
import { getProductStatus } from '../utils/store.js';
const features = [{ icon: 'box', title: 'Know your stock', text: 'Keep product details organized and see which items need attention.' }, { icon: 'receipt', title: 'Simplify selling', text: 'A focused checkout and receipt workflow is planned for the next checkpoint.' }, { icon: 'credit', title: 'Track customer credit', text: 'Keep track of balances and payment history with the connected credit module planned next.' }];
export default function Landing({ onExplore, isDark, onToggleDark, stats, products }) {
    const preview = [products.find(p => p.id === 'p1'), products.find(p => p.id === 'p4')].filter(Boolean);
    return <div className="min-h-screen bg-gradient-to-b from-brand-pale via-app-surface to-brand-pale dark:from-night-background dark:via-night-surface dark:to-night-background"><header className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-3 border-b border-app-border px-4 py-3 dark:border-night-border sm:px-6">
        <Brand onClick={() => window.scrollTo({ top: 0 })}/>
        <nav aria-label="Landing page" className="hidden items-center gap-7 text-sm font-semibold text-app-muted dark:text-night-muted md:flex">
          <a href="#features">Features</a>
          <a href="#about">About the demo</a>
        </nav>
        <div className="flex gap-2">
          <Button variant="secondary" icon={isDark ? 'sun' : 'moon'} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={onToggleDark}><span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span></Button>
          <Button onClick={onExplore}>Explore demo</Button>
        </div>
      </header>
    <main className="mx-auto max-w-[1220px] px-4 sm:px-6"><section className="grid items-center gap-10 py-12 sm:py-20 min-[901px]:grid-cols-[1.08fr_0.92fr] min-[901px]:py-24"><div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand-dark dark:bg-night-soft dark:text-night-accent"><Icon name="check" size={16}/>Made for sari-sari stores and small retailers</span>
            <h1 className="mt-5 text-[clamp(2.35rem,5vw,4.6rem)] leading-[1.02] font-extrabold tracking-[-0.045em]">A simpler way to run your <span className="text-brand-primary dark:text-night-accent">everyday store.</span></h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-app-muted dark:text-night-muted sm:text-lg">Manage your product catalog and stock, check store activity and explore the connected store-owner demo without a confusing interface.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button onClick={onExplore} icon="arrow" className="px-5 py-3">Explore demo</Button>
              <a href="#features" className="inline-flex min-h-11 items-center rounded-control border border-app-border bg-app-surface px-5 font-semibold text-brand-dark dark:border-night-border dark:bg-night-surface dark:text-night-text">See features</a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-app-muted dark:text-night-muted">
              {['Academic usability prototype', 'Responsive workspace', 'Sample store records'].map(text => <span key={text} className="flex items-center gap-1.5">
                <Icon name="check" size={16}/>
                {text}
              </span>)}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Sari-sari stores', 'Food & beverage', 'School supplies'].map(text => <span key={text} className="rounded-full border border-app-border px-3 py-1 text-xs font-semibold text-brand-dark dark:border-night-border dark:text-night-accent">
                {text}
              </span>)}
            </div>
          </div>
    <div className="relative min-w-0 px-1 py-4 sm:px-5">
            <div aria-hidden="true" className="absolute -top-3 left-1/4 rotate-[-9deg] rounded-panel bg-brand-soft p-4 text-brand-primary opacity-40 dark:bg-night-soft">
              <Icon name="receipt" size={30}/>
            </div>
            <div aria-hidden="true" className="absolute -right-1 top-1 rounded-panel bg-brand-soft p-4 text-brand-primary opacity-40 dark:bg-night-soft">
              <Icon name="store" size={30}/>
            </div>
            <div className="relative rounded-[24px] border-[10px] border-brand-dark bg-app-background shadow-2xl sm:rotate-[1.2deg] sm:border-[14px] dark:bg-night-background">
              <div className="flex gap-1.5 rounded-t-control border-b border-app-border bg-app-surface p-3 dark:border-night-border dark:bg-night-surface">
                {[1, 2, 3].map(dot => <span key={dot} className="h-2 w-2 rounded-full bg-app-border dark:bg-night-border"/>)}
              </div>
              <div className="space-y-3 p-3 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-extrabold">Good day, Rosa!</p>
                  <span className="rounded-full bg-brand-soft px-2 py-1 text-xs font-bold text-brand-dark dark:bg-night-soft dark:text-night-accent">Demo store</span>
                </div>
                <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
                  {[['Today’s sales', formatMoney(stats.todaySales)], ['Needs attention', stats.lowStock + stats.outOfStock], ['Products', stats.products]].map(([label, value]) => <div key={label} className="min-w-0 rounded-control border border-app-border bg-app-surface p-2.5 dark:border-night-border dark:bg-night-surface">
                    <p className="text-xs text-app-muted dark:text-night-muted">
                      {label}
                    </p>
                    <p className="mt-1 break-words text-base font-extrabold">
                      {value}
                    </p>
                  </div>)}
                </div>
                {preview.map(p => <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-control border border-app-border bg-app-surface p-2.5 dark:border-night-border dark:bg-night-surface">
                  <img src={productImage(p)} alt="" className="h-10 w-10 rounded-control"/>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-bold">
                      {p.name}
                    </p>
                    <p className="text-xs text-app-muted dark:text-night-muted">{p.qty} {p.unit} available</p>
                  </div>
                  <StatusBadge status={getProductStatus(p)}/>
                </div>)}
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-app-muted dark:text-night-muted">Live preview of sample store data</p>
          </div></section>
    <section id="features" className="scroll-mt-8 border-t border-app-border py-12 dark:border-night-border">
          <p className="text-sm font-bold text-brand-primary dark:text-night-accent">Features overview</p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Everyday tools, in one workspace</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {features.map(({ icon, title, text }) => <Panel key={title}>
              <span className="grid h-11 w-11 place-items-center rounded-control bg-brand-soft text-brand-primary dark:bg-night-soft dark:text-night-accent">
                <Icon name={icon}/>
              </span>
              <h3 className="mt-3 font-bold">
                {title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-app-muted dark:text-night-muted">
                {text}
              </p>
            </Panel>)}
          </div>
        </section><section id="about" className="pb-12">
          <Panel className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Explore the owner workspace</h2>
              <p className="mt-1 text-sm text-app-muted dark:text-night-muted">Browser-local demonstration only. No account, backend or real payments.</p>
            </div>
            <Button onClick={onExplore}>Explore demo</Button>
          </Panel>
        </section></main><footer className="border-t border-app-border px-4 py-6 text-center text-xs text-app-muted dark:border-night-border dark:text-night-muted">Railee Lime A. Policarpio · WEBPROG Activity 6 · TindaTrack Connected Store-Owner Edition</footer></div>;
}
