import { Button, Panel, StatusBadge } from './UI.jsx';
import { formatMoney } from '../utils/formatters.js';
import { productImage } from '../utils/productArt.js';
import { getProductStatus } from '../utils/store.js';
export default function ProductCard({ product, isSimpleView, onEdit, onStockIn }) {
    const { name, category, unit, qty, price, cost, sku, barcode, reorder } = product;
    return <Panel className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <img src={productImage(product)} alt="" className="h-14 w-14 shrink-0 rounded-control"/>
        <div className="min-w-0">
          <h3 className="break-words font-bold leading-tight">
            {name}
          </h3>
          <p className="mt-1 text-xs text-app-muted dark:text-night-muted">{category} · {unit}</p>
        </div>
      </div>
      <StatusBadge status={getProductStatus(product)}/>
      <dl className="grid grid-cols-2 gap-2 border-y border-app-border py-3 dark:border-night-border">
        <div className="min-w-0">
          <dt className="text-xs text-app-muted dark:text-night-muted">Selling price</dt>
          <dd className="break-words font-extrabold">
            {formatMoney(price)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-app-muted dark:text-night-muted">In store</dt>
          <dd className="break-words font-extrabold">{qty} <span className="text-xs font-normal">
              {unit}
            </span></dd>
        </div>
        {!isSimpleView && <>
          <div>
            <dt className="text-xs text-app-muted dark:text-night-muted">Buying cost</dt>
            <dd className="break-words text-sm font-semibold">
              {formatMoney(cost)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-app-muted dark:text-night-muted">Low-stock threshold</dt>
            <dd className="text-sm font-semibold">
              {reorder}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-app-muted dark:text-night-muted">SKU / Barcode</dt>
            <dd className="break-all text-sm">{sku || 'Not set'} / {barcode || 'Not set'}</dd>
          </div>
        </>}
      </dl>
      <div className="mt-auto grid grid-cols-2 gap-2">
        <Button variant="secondary" icon="edit" onClick={() => onEdit(product.id)} aria-label={`Edit ${name}`}>Edit</Button>
        <Button variant="secondary" icon="truck" onClick={() => onStockIn(product.id)} aria-label={`Stock in ${name}`}>Stock-in</Button>
      </div>
    </Panel>;
}
