import { useRef, useState } from 'react';
import { Button, FeedbackBanner } from './UI.jsx';
import { formatMoney, toCentavos, fromCentavos, wholeNumber, MAX_UNIT_CENTS } from '../utils/formatters.js';

// One operation ID per form, created on the first submit (not during render).
// A successful submit stays locked until the form closes. Invalid input can be corrected.
function useTransactionSubmit(onSave, setError, prefix) {
  const operation = useRef({ id: '', locked: false });
  return (event, values) => {
    event.preventDefault();
    const current = operation.current;
    if (current.locked) return;
    current.locked = true;
    if (!current.id) current.id = `${prefix}-${crypto.randomUUID()}`;
    const result = onSave({ ...values, id: current.id });
    if (!result.ok) {
      current.locked = false;
      setError(result.error);
    }
  };
}

function Field({ label, children }) {
  return <label className="block min-w-0"><span className="mb-1 block text-sm font-semibold">{label}</span>{children}</label>;
}
function FormActions({ onClose, label }) {
  return <div className="flex flex-wrap justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">{label}</Button></div>;
}
export function StockInForm({ products, productId, onSave, onClose }) {
  const first = products.find(p => p.id === productId) ?? products[0];
  const [draft, setDraft] = useState({ productId: first?.id ?? '', qty: '', unitCost: String(first?.cost ?? 0), sourceType: 'Supplier', sourceName: '' });
  const [error, setError] = useState('');
  const submit = useTransactionSubmit(onSave, setError, 'ST');
  const product = products.find(p => p.id === draft.productId);
  const change = (key, value) => { setDraft(prev => ({ ...prev, [key]: value })); setError(''); };
  let estimate = null;
  try {
    if (!product) throw new Error('Select a product.');
    const qty = wholeNumber(draft.qty, 'Received quantity', 1);
    wholeNumber(product.qty + qty, 'Resulting stock');
    estimate = fromCentavos(toCentavos(draft.unitCost, MAX_UNIT_CENTS) * qty);
  } catch { /* Invalid drafts have no estimate. */ }
  return <form noValidate className="space-y-4" onSubmit={e => submit(e, draft)}>
    <Field label="Product"><select className="field" value={draft.productId} onChange={e => { const p = products.find(item => item.id === e.target.value); setDraft(prev => ({ ...prev, productId: e.target.value, unitCost: String(p?.cost ?? 0) })); setError(''); }}>{products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.qty} available)</option>)}</select></Field>
    {product && <p className="text-sm text-app-muted dark:text-night-muted">Current stock: {product.qty} {product.unit}. Restocking also updates the buying cost.</p>}
    <div className="grid gap-3 sm:grid-cols-2"><Field label="Received quantity"><input className="field" inputMode="numeric" value={draft.qty} onChange={e => change('qty', e.target.value)}/></Field><Field label="Unit buying cost (₱)"><input className="field" inputMode="decimal" value={draft.unitCost} onChange={e => change('unitCost', e.target.value)}/></Field></div>
    <Field label="Source type"><select className="field" value={draft.sourceType} onChange={e => change('sourceType', e.target.value)}>{['Supplier', 'Wholesaler', 'Retailer', 'Other'].map(s => <option key={s}>{s}</option>)}</select></Field>
    <Field label="Source name (optional)"><input className="field" maxLength={100} value={draft.sourceName} onChange={e => change('sourceName', e.target.value)}/></Field>
    <p className="rounded-control bg-brand-pale p-3 font-bold dark:bg-night-soft">Total buying cost: {estimate === null ? 'Not calculated' : formatMoney(estimate)}</p>
    {error && <FeedbackBanner tone="error">{error}</FeedbackBanner>}
    <FormActions onClose={onClose} label="Record stock-in"/>
  </form>;
}
export function CustomerForm({ customer, onSave, onClose }) {
  const [name, setName] = useState(customer?.name ?? '');
  const [error, setError] = useState('');
  const submit = useTransactionSubmit(onSave, setError, 'C');
  return <form noValidate className="space-y-4" onSubmit={e => submit(e, { customerId: customer?.id, name, phone: customer?.phone ?? '', address: customer?.address ?? '' })}>
    <Field label="Customer name"><input className="field" maxLength={90} value={name} onChange={e => { setName(e.target.value); setError(''); }}/></Field>
    <p className="text-sm text-app-muted dark:text-night-muted">Use fictional customer names for this demo. Existing credit records are preserved.</p>
    {error && <FeedbackBanner tone="error">{error}</FeedbackBanner>}
    <FormActions onClose={onClose} label={customer ? 'Save changes' : 'Add customer'}/>
  </form>;
}
export function PaymentForm({ customer, onSave, onClose }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const submit = useTransactionSubmit(onSave, setError, 'PAY');
  return <form noValidate className="space-y-4" onSubmit={e => submit(e, { customerId: customer.id, amount, note })}>
    <p className="font-bold break-words">{customer.name}</p><p className="text-sm">Outstanding balance: <strong>{formatMoney(customer.creditBalance)}</strong></p>
    <Field label="Payment amount (₱)"><input className="field" inputMode="decimal" value={amount} onChange={e => { setAmount(e.target.value); setError(''); }}/></Field>
    <Button variant="secondary" onClick={() => { setAmount(String(customer.creditBalance)); setError(''); }}>Use full balance</Button>
    <Field label="Note (optional)"><input className="field" maxLength={150} value={note} onChange={e => setNote(e.target.value)}/></Field>
    {error && <FeedbackBanner tone="error">{error}</FeedbackBanner>}
    <FormActions onClose={onClose} label="Record payment"/>
  </form>;
}
