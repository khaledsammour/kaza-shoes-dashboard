import { money } from '../services/money';
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Order } from '../types';
import type { Text } from '../locales/messages';
import { api, errorMessage } from '../services/api';
export function OrderDetail({
  order,
  t,
  onClose,
  onSaved,
}: {
  order: Order;
  t: Text;
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const transitions: Record<string, string[]> = {
    pending: ['processing', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: [],
  };
  return (
    <dialog ref={dialog} onCancel={onClose} className="editor">
      <header>
        <div>
          <span className="eyebrow">#{order.reference.slice(0, 8)}</span>
          <h2>{t.orderDetails}</h2>
        </div>
        <button className="icon-button" aria-label={t.close} onClick={onClose}>
          <X />
        </button>
      </header>
      <div className="order-body">
        <h3>{order.name}</h3>
        <p>
          {order.email} · {order.phone}
        </p>
        <h4>{t.delivery}</h4>
        <p>
          {order.city} · {order.address}
        </p>
        <h4>{t.items}</h4>
        {order.items.map((i) => (
          <div className="order-line" key={i.id}>
            <span>
              {i.name}
              <small>
                {i.sku} · {t.size} {i.size} · {t.quantity}: {i.quantity}
              </small>
            </span>
            <strong>
              {money(i.quantity * i.unit_price, order.currency, t)}
            </strong>
          </div>
        ))}
        <div className="order-line">
          <span>{t.shipping}</span>
          <strong>{money(order.shipping, order.currency, t)}</strong>
        </div>
        <div className="order-line">
          <span>{t.total}</span>
          <strong>{money(order.total, order.currency, t)}</strong>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await api.patch(`/orders/${order.id}`, {
                status: new FormData(e.currentTarget).get('status'),
              });
              onSaved();
            } catch (err) {
              setError(errorMessage(err, t.error));
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            {t.status}
            <select name="status" defaultValue={order.status}>
              {[order.status, ...(transitions[order.status] || [])].map(
                (status) => (
                  <option value={status} key={status}>
                    {t[status as keyof Text]}
                  </option>
                ),
              )}
            </select>
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button
            className="primary"
            disabled={busy || !transitions[order.status]?.length}
          >
            {t.updateStatus}
          </button>
        </form>
      </div>
    </dialog>
  );
}
