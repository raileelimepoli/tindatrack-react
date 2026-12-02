import Icon from '../components/Icon.jsx';
import { Button, EmptyState, PageHeading } from '../components/UI.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { categories } from '../utils/productArt.js';
import { getProductStatus } from '../utils/store.js';
export default function Inventory({ products, filters, onFilters, isSimpleView, onToggleView, onAdd, onEdit, onStockIn }) {
    const { query, category, status } = filters;
    const visible = products.filter(p => [p.name, p.category, p.sku, p.barcode].some(v => v.toLowerCase().includes(query.trim().toLowerCase())) && (category === 'All' || p.category === category) && (status === 'All' || (status === 'Needs Attention' ? getProductStatus(p) !== 'In Stock' : getProductStatus(p) === status)));
    const update = (key, value) => onFilters({ ...filters, [key]: value });
    const clear = () => onFilters({ query: '', category: 'All', status: 'All' });
    return <div className="space-y-4">
      <PageHeading title="Inventory" description="Search your catalog and manage product records.">
        <Button variant="secondary" icon="eye" onClick={onToggleView}>
          {isSimpleView ? 'Full inventory' : 'Simple inventory'}
        </Button>
        <Button icon="plus" onClick={onAdd}>Add Product</Button>
      </PageHeading>
      <div className="grid gap-2 min-[701px]:grid-cols-[2fr_1fr_1fr]">
        <label className="relative min-w-0">
          <span className="sr-only">Search products</span>
          <Icon name="search" className="pointer-events-none absolute left-3 top-3.5 text-app-muted dark:text-night-muted" size={18}/>
          <input type="search" value={query} onChange={e => update('query', e.target.value)} placeholder="Search name, SKU or barcode" className="field pl-10"/>
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select className="field" value={category} onChange={e => update('category', e.target.value)}>
            {['All', ...categories].map(c => <option key={c} value={c}>
              {c === 'All' ? 'All categories' : c}
            </option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Stock status</span>
          <select className="field" value={status} onChange={e => update('status', e.target.value)}>
            {['All', 'Needs Attention', 'In Stock', 'Low Stock', 'Out of Stock'].map(s => <option key={s} value={s}>
              {s === 'All' ? 'All statuses' : s}
            </option>)}
          </select>
        </label>
      </div>
      {isSimpleView && <p className="rounded-control border border-brand-primary/15 bg-brand-pale p-3 text-sm text-app-muted dark:border-night-border dark:bg-night-soft dark:text-night-muted"><strong>Simple View is on.</strong> See prices, stock and essential actions. Switch to Full inventory for SKU, barcode, buying cost and thresholds.</p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm text-app-muted dark:text-night-muted">Showing {visible.length} of {products.length} products</p>
        <Button variant="secondary" onClick={clear} disabled={query === '' && category === 'All' && status === 'All'}>Clear filters</Button>
      </div>
      {visible.length ? <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,235px),1fr))] gap-3">
        {visible.map(p => <ProductCard key={p.id} product={p} isSimpleView={isSimpleView} onEdit={onEdit} onStockIn={onStockIn}/>)}
      </div> : <EmptyState title="No matching products" description="Try another search or clear the category and stock filters.">
        <Button variant="secondary" onClick={clear}>Clear filters</Button>
      </EmptyState>}
    </div>;
}
