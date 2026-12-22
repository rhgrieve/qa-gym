import { useEffect, useState, type FormEvent } from 'react';
import type { AppProps } from './apps';

interface Item {
  name: string;
  cents: number;
  qty: number;
  removed: boolean;
}

const START: Item[] = [
  { name: 'Notebook', cents: 500, qty: 1, removed: false },
  { name: 'Pen set', cents: 1250, qty: 1, removed: false },
  { name: 'Backpack', cents: 4000, qty: 1, removed: false },
];

export const SHIPPING_CENTS = 500;
export const FREE_SHIPPING_FROM = 5000;
const money = (c: number) => `$${(c / 100).toFixed(2)}`;

export function CartApp({ bugs, onBug }: AppProps) {
  const [items, setItems] = useState(START);
  const [code, setCode] = useState('');
  const [coupons, setCoupons] = useState(0);
  const [note, setNote] = useState('');

  const inCart = items.filter((i) => !i.removed);
  const charged = bugs.has('remove-total') ? items : inCart;
  const subtotal = charged.reduce((s, i) => s + i.cents * i.qty, 0);
  const discount = Math.round(subtotal * 0.1 * coupons);
  const after = subtotal - discount;
  const shipBase = bugs.has('ship-prediscount') ? subtotal : after;
  const free = bugs.has('ship-threshold') ? shipBase > FREE_SHIPPING_FROM : shipBase >= FREE_SHIPPING_FROM;
  const empty = inCart.length === 0;
  const shipping = empty || free ? 0 : SHIPPING_CENTS;
  const total = after + shipping;
  const sloppyTotal = bugs.has('rounding') && total % 10 === 0;

  // These bugs show up in derived amounts rather than in a handler, so they are reported here.
  useEffect(() => {
    if (empty) return;
    if (bugs.has('ship-threshold') && shipBase === FREE_SHIPPING_FROM) onBug('ship-threshold');
    if (bugs.has('ship-prediscount') && subtotal >= FREE_SHIPPING_FROM !== after >= FREE_SHIPPING_FROM) onBug('ship-prediscount');
    if (sloppyTotal) onBug('rounding');
  });

  const minQty = bugs.has('qty-zero') ? 0 : 1;
  const maxQty = bugs.has('qty-max') ? 11 : 10;
  const change = (name: string, by: number) => {
    setItems((list) =>
      list.map((i) => {
        if (i.name !== name) return i;
        const qty = Math.min(maxQty, Math.max(minQty, i.qty + by));
        if (qty === 0) onBug('qty-zero');
        if (qty === 11) onBug('qty-max');
        return { ...i, qty };
      }),
    );
  };
  const remove = (name: string) => {
    if (bugs.has('remove-total')) onBug('remove-total');
    setItems((list) => list.map((i) => (i.name === name ? { ...i, removed: true } : i)));
  };

  const apply = (e: FormEvent) => {
    e.preventDefault();
    const typed = code.trim();
    const isSave10 = typed.toUpperCase() === 'SAVE10';
    if (!isSave10 || (bugs.has('coupon-case') && typed !== 'SAVE10')) {
      if (isSave10) onBug('coupon-case');
      setNote('Coupon not recognised.');
    } else if (coupons === 0) {
      setCoupons(1);
      setNote('Coupon applied: 10% off.');
    } else if (bugs.has('coupon-stack') && coupons < 5) {
      onBug('coupon-stack');
      setCoupons(coupons + 1);
      setNote('Coupon applied: 10% off.');
    } else {
      setNote('Coupon already applied.');
    }
  };

  return (
    <main className="app">
      <h1>Your cart</h1>
      {empty ? (
        <p className="muted">Your cart is empty.</p>
      ) : (
        <ul className="cart" aria-label="Cart items">
          {inCart.map((i) => (
            <li key={i.name}>
              <span className="name">{i.name}</span>
              <span className="price">{money(i.cents)}</span>
              <span className="stepper">
                <button type="button" aria-label={`Decrease quantity of ${i.name}`} disabled={i.qty <= minQty} onClick={() => change(i.name, -1)}>
                  −
                </button>
                <span data-testid="qty" aria-label={`Quantity of ${i.name}`}>
                  {i.qty}
                </span>
                <button type="button" aria-label={`Increase quantity of ${i.name}`} disabled={i.qty >= maxQty} onClick={() => change(i.name, 1)}>
                  +
                </button>
              </span>
              <span className="line" data-testid="line-total">
                {money(i.cents * i.qty)}
              </span>
              <button type="button" className="link" aria-label={`Remove ${i.name}`} onClick={() => remove(i.name)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <form className="coupon" onSubmit={apply}>
        <label htmlFor="coupon">Coupon code</label>
        <input id="coupon" className="input" value={code} autoComplete="off" onChange={(e) => setCode(e.target.value)} />
        <button type="submit">Apply</button>
        {note && (
          <p role="status" className="muted">
            {note}
          </p>
        )}
      </form>

      <dl className="summary">
        <dt>Subtotal</dt>
        <dd data-testid="subtotal">{money(subtotal)}</dd>
        <dt>Discount</dt>
        <dd data-testid="discount">{discount ? `−${money(discount)}` : money(0)}</dd>
        <dt>Shipping</dt>
        <dd data-testid="shipping">{shipping ? money(shipping) : empty ? money(0) : 'Free'}</dd>
        <dt className="total">Total</dt>
        <dd className="total" data-testid="total">
          {sloppyTotal ? `$${total / 100}` : money(total)}
        </dd>
      </dl>
    </main>
  );
}
