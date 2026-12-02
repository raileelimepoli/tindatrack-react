import Icon from './Icon.jsx';
import { Brand, Button } from './UI.jsx';
import Modal from './Modal.jsx';
import { links, viewTitle } from '../utils/navigation.js';
function NavLinks({ activeView, onNavigate }) {
    return <nav aria-label="Store workspace" className="grid gap-1">
      {links.map(({ id, label, icon }, index) => <div key={id}>
        {(index === 0 || index === 4) && <p className="px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-wider text-app-muted dark:text-night-muted">
          {index === 0 ? 'Workspace' : 'More'}
        </p>}
        <button type="button" aria-current={activeView === id ? 'page' : undefined} onClick={() => onNavigate(id)} className={`flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-sm font-semibold ${activeView === id ? 'bg-brand-soft text-brand-dark dark:bg-night-soft dark:text-night-accent' : 'text-app-muted hover:bg-app-background dark:text-night-muted dark:hover:bg-night-input'}`}>
          <Icon name={icon}/>
          {label}
        </button>
      </div>)}
    </nav>;
}
export function Sidebar({ activeView, onNavigate, onHome }) {
    return <aside className="fixed inset-y-0 left-0 z-20 hidden w-[270px] flex-col overflow-y-auto border-r border-app-border bg-app-surface p-4 dark:border-night-border dark:bg-night-surface min-[861px]:flex">
      <Brand onClick={onHome}/>
      <div className="mt-5">
        <NavLinks activeView={activeView} onNavigate={onNavigate}/>
      </div>
      <div className="mt-auto border-t border-app-border pt-4 dark:border-night-border">
        <p className="text-xs font-bold text-app-muted dark:text-night-muted">Connected Store-Owner Edition</p>
        <p className="mt-1 text-xs text-app-muted dark:text-night-muted">Academic demo · Browser-local data</p>
        <Button variant="secondary" onClick={onHome} className="mt-3 w-full">Back to home</Button>
      </div>
    </aside>;
}
export function Navbar({ activeView, isDark, onToggleDark, onNavigate, onOpenMenu }) {
    return <header className="sticky top-0 z-10 flex min-h-[72px] flex-wrap items-center justify-between gap-2 border-b border-app-border bg-app-surface px-3 py-2 dark:border-night-border dark:bg-night-surface sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" onClick={onOpenMenu} aria-label="Open navigation" className="grid min-h-11 min-w-11 place-items-center rounded-control hover:bg-app-background dark:hover:bg-night-input min-[861px]:hidden">
          <Icon name="menu"/>
        </button>
        <span className="text-sm font-extrabold sm:text-lg">
          {viewTitle(activeView)}
        </span>
        <span className="hidden rounded-full bg-brand-soft px-2 py-1 text-xs font-bold text-brand-dark dark:bg-night-soft dark:text-night-accent sm:inline">Owner</span>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="secondary" icon={isDark ? 'sun' : 'moon'} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={onToggleDark}>
          <span className="hidden sm:inline">
            {isDark ? 'Light' : 'Dark'}
          </span>
        </Button>
        <Button icon="plus" onClick={() => onNavigate('pos')} className="hidden min-[861px]:inline-flex">New Sale</Button>
      </div>
    </header>;
}
export function BottomNav({ activeView, onNavigate, onOpenMenu }) {
    return <nav aria-label="Mobile shortcuts" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-app-border bg-app-surface px-1 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] dark:border-night-border dark:bg-night-surface min-[861px]:hidden">
      {links.slice(0, 4).map(({ id, icon, label, short }) => <button key={id} type="button" aria-current={activeView === id ? 'page' : undefined} onClick={() => onNavigate(id)} className={`flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-control text-[10px] font-bold ${activeView === id ? 'bg-brand-soft text-brand-dark dark:bg-night-soft dark:text-night-accent' : 'text-app-muted dark:text-night-muted'}`}>
        <Icon name={icon}/>
        {short ?? label}
      </button>)}
      <button type="button" onClick={onOpenMenu} aria-haspopup="dialog" className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-control text-[10px] font-bold ${['history', 'settings'].includes(activeView) ? 'bg-brand-soft text-brand-dark dark:bg-night-soft dark:text-night-accent' : 'text-app-muted dark:text-night-muted'}`}><Icon name="more"/>More</button>
    </nav>;
}
export function NavigationMenu({ activeView, onNavigate, onHome, onClose }) { return <Modal title="Store navigation" onClose={onClose}>
      <NavLinks activeView={activeView} onNavigate={onNavigate}/>
      <Button variant="secondary" onClick={onHome} className="mt-4 w-full">Back to home</Button>
    </Modal>; }
