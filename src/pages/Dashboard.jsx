import Icon from '../components/Icon.jsx';
import { Button, EmptyState, PageHeading, Panel, StatCard, StatusBadge } from '../components/UI.jsx';
import { formatMoney, formatDate } from '../utils/formatters.js';
import { productImage } from '../utils/productArt.js';
import { getProductStatus, getTopProducts } from '../utils/store.js';
export default function Dashboard({ store, stats, today, isSimpleView, onToggleView, onAdd, onNavigate, onStockIn, onAttention }) {
    const attention = store.products.filter(p => getProductStatus(p) !== 'In Stock').sort((a, b) => a.qty - b.qty);
    const recent = [...store.sales].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 5);
    const top = getTopProducts(store);
    const actions = [{ label: 'Add product', detail: 'Create a product record', icon: 'plus', run: onAdd }, { label: 'New sale', detail: 'Open checkout workspace', icon: 'receipt', run: () => onNavigate('pos') }, { label: 'Stock in', detail: 'Open stock-in workspace', icon: 'truck', run: onStockIn }];
    return <div className="space-y-5"><PageHeading title="Dashboard" description="A focused overview of your everyday store tasks.">
        <Button variant="secondary" icon="eye" onClick={onToggleView}>
          {isSimpleView ? 'Full dashboard' : 'Simple dashboard'}
        </Button>
        <Button icon="plus" onClick={() => onNavigate('pos')}>New Sale</Button>
      </PageHeading>
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-panel border border-brand-primary/15 bg-gradient-to-r from-app-surface to-brand-pale p-5 sm:p-6 dark:border-night-border dark:from-night-surface dark:to-night-soft">
        <div className="min-w-0 flex-1">
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand-dark dark:bg-night-background dark:text-night-accent">Store overview</span>
          <h2 className="mt-3 text-2xl font-extrabold">Good day, Rosa!</h2>
          <p className="mt-1 text-sm text-app-muted dark:text-night-muted sm:text-base">Start with quick actions and the Needs Attention list. Switch to Full dashboard to see more store activity.</p>
        </div>
        <span className="rounded-control border border-app-border bg-app-surface p-3 text-sm font-bold text-brand-dark dark:border-night-border dark:bg-night-surface dark:text-night-accent">
          {formatDate(today)}
        </span>
      </section>
    <div className={`grid gap-3 min-[561px]:grid-cols-2 ${!isSimpleView ? 'min-[1200px]:grid-cols-4' : ''}`}>
        <StatCard icon="box" value={stats.products} label="Catalog products" detail="Includes zero-stock items"/>
        <StatCard icon="receipt" value={formatMoney(stats.todaySales)} label="Today's store sales" detail={`${stats.transactionCount} transaction(s)`} tone="blue"/>
        {!isSimpleView && <>
          <StatCard icon="warning" value={stats.lowStock + stats.outOfStock} label="Needs attention" detail={`${stats.outOfStock} out of stock`}/>
          <StatCard icon="credit" value={formatMoney(stats.outstandingCredit)} label="Outstanding credit" detail={`${stats.customersOwing} customer(s)`} tone="blue"/>
        </>}
      </div>
    {isSimpleView && <p className="rounded-control border border-brand-primary/15 bg-brand-pale p-3 text-sm text-app-muted dark:border-night-border dark:bg-night-soft dark:text-night-muted"><strong>Simple View is on.</strong> Recent Sales and Top Products are hidden until you switch to Full dashboard.</p>}
    <section>
        <h2 className="mb-3 text-lg font-bold">Quick actions</h2>
        <div className="grid gap-3 min-[701px]:grid-cols-3">
          {actions.map(({ label, detail, icon, run }) => <button key={label} type="button" onClick={run} className="flex min-h-20 items-center gap-3 rounded-card border border-app-border bg-app-surface p-4 text-left hover:border-brand-primary dark:border-night-border dark:bg-night-surface dark:hover:border-night-accent">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-control bg-brand-soft text-brand-dark dark:bg-night-soft dark:text-night-accent">
              <Icon name={icon}/>
            </span>
            <span>
              <strong className="block">
                {label}
              </strong>
              <span className="text-sm text-app-muted dark:text-night-muted">
                {detail}
              </span>
            </span>
          </button>)}
        </div>
      </section>
    <Panel>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">Needs Attention</h2>
            <p className="text-sm text-app-muted dark:text-night-muted">{attention.length} product(s) low or out of stock</p>
          </div>
          <Button variant="secondary" onClick={onAttention}>View all</Button>
        </div>
        {attention.length === 0 ? <EmptyState title="All stock levels look good" description="No products need restocking right now."/> : <ul className="divide-y divide-app-border dark:divide-night-border">
          {attention.slice(0, 3).map(p => <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
            <img src={productImage(p)} alt="" className="h-12 w-12 rounded-control"/>
            <div className="min-w-0 flex-1">
              <p className="break-words font-bold">
                {p.name}
              </p>
              <p className="text-sm text-app-muted dark:text-night-muted">{p.qty} {p.unit} left · threshold {p.reorder}</p>
            </div>
            <StatusBadge status={getProductStatus(p)}/>
          </li>)}
        </ul>}
      </Panel>
    {!isSimpleView && <div className="grid gap-4 min-[1100px]:grid-cols-2">
        <Panel>
          <h2 className="mb-3 text-lg font-bold">Recent Sales</h2>
          {recent.length ? <ul className="divide-y divide-app-border dark:divide-night-border">
            {recent.map(s => <li key={s.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
              <div>
                <p className="font-bold">
                  {s.id}
                </p>
                <p className="text-app-muted dark:text-night-muted">{formatDate(s.date)} · {s.payment}</p>
              </div>
              <strong>
                {formatMoney(s.total)}
              </strong>
            </li>)}
          </ul> : <p className="text-sm">No sales yet.</p>}
        </Panel>
        <Panel>
          <h2 className="text-lg font-bold">Top Products</h2>
          <p className="mb-3 text-xs text-app-muted dark:text-night-muted">Gross product sales before discounts · all recorded sales</p>
          {top.length ? <ul className="space-y-3">
            {top.map(p => <li key={p.productId}>
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span className="min-w-0 break-words font-semibold">
                  {p.name}
                </span>
                <strong>
                  {formatMoney(p.revenue)}
                </strong>
              </div>
              <div className="mt-1 h-2 rounded-full bg-brand-soft dark:bg-night-input">
                <div className="h-full rounded-full bg-brand-primary dark:bg-night-accent" style={{ width: `${p.revenue / top[0].revenue * 100}%` }}/>
              </div>
            </li>)}
          </ul> : <p className="text-sm">No product sales yet.</p>}
        </Panel>
      </div>}
  </div>;
}
