import { useEffect, useRef, useState } from 'react';
import { Button, FeedbackBanner } from './UI.jsx';
import { categories, categoryArtDefaults, productImage } from '../utils/productArt.js';
function Field({ label, name, value, onChange, type = 'text', ...props }) {
    return <label className="block min-w-0">
      <span className="mb-1 block text-sm font-semibold">
        {label}
      </span>
      <input name={name} type={type} className="field" value={value} onChange={onChange} {...props}/>
    </label>;
}
export default function ProductForm({ product, onSave, onClose }) {
    const [draft, setDraft] = useState(() => ({ name: product?.name ?? '', category: product?.category ?? 'Food', sku: product?.sku ?? '', barcode: product?.barcode ?? '', unit: product?.unit ?? 'piece', cost: String(product?.cost ?? 0), price: String(product?.price ?? ''), qty: String(product?.qty ?? 0), reorder: String(product?.reorder ?? 10) }));
    const [error, setError] = useState('');
    const errorRef = useRef(null);
    useEffect(() => {
        if (error) errorRef.current?.scrollIntoView({ block: 'nearest' });
    }, [error]);
    const change = e => { setDraft(prev => ({ ...prev, [e.target.name]: e.target.value })); setError(''); };
    const submit = e => { e.preventDefault(); const result = onSave({ ...draft, productId: product?.id }); if (!result.ok)
        setError(result.error); };
    const art = product?.category === draft.category ? product.image : categoryArtDefaults[draft.category];
    return <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex items-center gap-3 rounded-control bg-brand-pale p-3 dark:bg-night-soft">
        <img src={productImage(art)} alt="" className="h-16 w-16 rounded-control"/>
        <p className="text-sm text-app-muted dark:text-night-muted">Product illustration follows the selected category. No image upload needed.</p>
      </div>
      {error && <div ref={errorRef}><FeedbackBanner tone="error">
        {error}
      </FeedbackBanner></div>}
      <Field label="Product name *" name="name" value={draft.name} onChange={change} required maxLength={90}/>
      <div className="grid gap-3 min-[480px]:grid-cols-2">
        <label className="min-w-0">
          <span className="mb-1 block text-sm font-semibold">Category *</span>
          <select name="category" className="field" value={draft.category} onChange={change}>
            {categories.map(c => <option key={c}>
              {c}
            </option>)}
          </select>
        </label>
        <Field label="Unit *" name="unit" value={draft.unit} onChange={change} required maxLength={25}/>
        <Field label="SKU" name="sku" value={draft.sku} onChange={change} maxLength={36}/>
        <Field label="Barcode" name="barcode" value={draft.barcode} onChange={change} maxLength={36}/>
        <Field label="Buying cost (₱) *" name="cost" value={draft.cost} onChange={change} inputMode="decimal" required/>
        <Field label="Selling price (₱) *" name="price" value={draft.price} onChange={change} inputMode="decimal" required/>
        {product ? <div>
          <span className="mb-1 block text-sm font-semibold">Current stock</span>
          <p className="rounded-control border border-app-border p-3 text-sm dark:border-night-border">{product.qty} {product.unit}</p>
        </div> : <Field label="Opening stock *" name="qty" value={draft.qty} onChange={change} inputMode="numeric" required/>}
        <Field label="Low-stock threshold *" name="reorder" value={draft.reorder} onChange={change} inputMode="numeric" required/>
      </div>
      {product && <p className="text-xs text-app-muted dark:text-night-muted">Current stock cannot be edited here. Use stock-in or checkout to record quantity changes.</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit">
          {product ? 'Save changes' : 'Add product'}
        </Button>
      </div>
    </form>;
}
