import Icon from './Icon.jsx';
export function Brand({ onClick }) {
    return <button type="button" onClick={onClick} className="flex items-center gap-2.5 font-extrabold text-brand-dark dark:text-night-text min-h-11"><span className="grid h-10 w-10 place-items-center rounded-control bg-brand-primary text-white shadow-sm">
        <Icon name="store" size={22}/>
      </span>TindaTrack</button>;
}
export function Button({ children, icon, variant = 'primary', className = '', ...props }) {
    const styles = variant === 'primary' ? 'bg-brand-primary text-white hover:bg-brand-dark dark:bg-night-accent dark:text-brand-dark dark:hover:bg-brand-soft' : variant === 'danger' ? 'bg-danger-soft text-danger-ink dark:bg-night-danger dark:text-red-200' : 'border border-app-border bg-app-surface text-brand-dark hover:bg-brand-pale dark:border-night-border dark:bg-night-surface dark:text-night-text dark:hover:bg-night-soft';
    return <button type="button" {...props} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-3.5 py-2 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${styles} ${className}`}>{icon && <Icon name={icon} size={18}/>} {children}</button>;
}
export function Panel({ children, className = '' }) { return <section className={`min-w-0 rounded-card border border-app-border bg-app-surface p-4 sm:p-5 shadow-xs dark:border-night-border dark:bg-night-surface ${className}`}>
      {children}
    </section>; }
export function StatusBadge({ status }) {
    const tone = status === 'Out of Stock' || status === 'Overdue' ? 'bg-danger-soft text-danger-ink dark:bg-night-danger dark:text-red-200' : (status === 'Low Stock' || status === 'Active') ? 'bg-warning-soft text-warning-ink dark:bg-night-warning dark:text-amber-200' : 'bg-brand-soft text-brand-dark dark:bg-night-soft dark:text-night-accent';
    return <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>
      {status}
    </span>;
}
export function StatCard({ icon, label, value, detail, tone = 'green' }) {
    return <Panel className="flex items-center gap-3.5">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-card ${tone === 'blue' ? 'bg-info-soft text-info-ink dark:bg-night-info dark:text-blue-200' : 'bg-brand-soft text-brand-dark dark:bg-night-soft dark:text-night-accent'}`}>
        <Icon name={icon} size={23}/>
      </span>
      <div className="min-w-0">
        <p className="break-words text-xl font-extrabold sm:text-2xl">
          {value}
        </p>
        <p className="text-sm text-app-muted dark:text-night-muted">
          {label}
        </p>
        <p className="mt-1 text-xs text-app-muted dark:text-night-muted">
          {detail}
        </p>
      </div>
    </Panel>;
}
export function FeedbackBanner({ children, tone = 'info', onDismiss }) {
    const colors = tone === 'error' ? 'border-danger-ink/20 bg-danger-soft text-danger-ink dark:border-night-border dark:bg-night-danger dark:text-red-200' : tone === 'success' ? 'border-brand-primary/20 bg-brand-soft text-brand-dark dark:border-night-border dark:bg-night-soft dark:text-night-accent' : 'border-info-ink/20 bg-info-soft text-info-ink dark:border-night-border dark:bg-night-info dark:text-blue-200';
    return <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2.5 rounded-control border px-3 py-2.5 text-sm ${colors}`}>
      <Icon name={tone === 'error' ? 'warning' : tone === 'success' ? 'check' : 'info'} size={18} className="mt-0.5"/>
      <div className="min-w-0 flex-1 break-words">
        {children}
      </div>
      {onDismiss && <button type="button" aria-label="Dismiss message" onClick={onDismiss} className="grid min-h-11 min-w-11 -my-2 place-items-center">
        <Icon name="close" size={18}/>
      </button>}
    </div>;
}
export function PageHeading({ title, description, children }) { return <header className="flex flex-col gap-3 min-[701px]:flex-row min-[701px]:items-start min-[701px]:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-app-muted dark:text-night-muted sm:text-base">
          {description}
        </p>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">
        {children}
      </div>}
    </header>; }
export function EmptyState({ title, description, children }) { return <Panel className="py-8 text-center">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand-primary dark:bg-night-soft dark:text-night-accent">
        <Icon name="box" size={24}/>
      </div>
      <h3 className="font-bold">
        {title}
      </h3>
      <p className="mt-1 text-sm text-app-muted dark:text-night-muted">
        {description}
      </p>
      {children && <div className="mt-4">
        {children}
      </div>}
    </Panel>; }
