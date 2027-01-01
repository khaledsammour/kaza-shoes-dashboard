import { money } from '../services/money';
import {
  Package,
  ShoppingBag,
  Users,
  ArrowUpRight,
  CircleDollarSign,
} from 'lucide-react';
import type { Stats, Tab } from '../types';
import type { Text } from '../locales/messages';
export function Overview({
  stats,
  t,
  onTab,
}: {
  stats: Stats;
  t: Text;
  onTab: (tab: Tab) => void;
}) {
  const metrics = [
    {
      label: t.orderValue,
      value: stats.order_value.toLocaleString('en-US', {
        maximumFractionDigits: 3,
      }),
      suffix: t.currency,
      icon: CircleDollarSign,
    },
    { label: t.orders, value: stats.orders, icon: ShoppingBag },
    { label: t.products, value: stats.products, icon: Package },
    { label: t.customers, value: stats.customers, icon: Users },
  ];
  const max = Math.max(1, ...stats.daily_orders.map((x) => x.count));
  return (
    <>
      {stats.prices_to_review > 0 && (
        <div className="error">
          <button type="button" onClick={() => onTab('products')}>
            {t.reviewHint} ({stats.prices_to_review})
          </button>
        </div>
      )}
      <div className="metrics">
        {metrics.map((m) => (
          <article className="metric" key={m.label}>
            <div>
              <span>{m.label}</span>
              <m.icon size={19} />
            </div>
            <strong>
              {m.value}
              <small>{m.suffix}</small>
            </strong>
            <span className="metric-foot">
              {m.label === t.orderValue ? t.orderValueHint : t.workspace}
            </span>
          </article>
        ))}
      </div>
      <div className="overview-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">{t.sales}</span>
              <h2>{t.lastSeven}</h2>
            </div>
            <span className="pill">
              {stats.orders} {t.orders}
            </span>
          </div>
          <div
            className="chart"
            role="img"
            aria-label={stats.daily_orders
              .map((x) => `${x.date}: ${x.count}`)
              .join(', ')}
          >
            {stats.daily_orders.map((day) => (
              <div key={day.date}>
                <span>{day.count}</span>
                <div className="bar-track">
                  <div
                    className="bar"
                    style={{
                      height: `${Math.max(3, (day.count / max) * 100)}%`,
                    }}
                  />
                </div>
                <small>{day.date.slice(5)}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>{t.inventory}</h2>
            <span className="attention-count">{stats.low_stock}</span>
          </div>
          {stats.low_stock_products.length ? (
            stats.low_stock_products.map((p) => (
              <div className="stock-row" key={p.id}>
                <span className="stock-icon">
                  <Package size={19} />
                </span>
                <div>
                  <strong>{p.name_en}</strong>
                  <small>{p.sku}</small>
                </div>
                <span className="badge warning">{p.stock_quantity}</span>
              </div>
            ))
          ) : (
            <p className="muted">{t.noLowStock}</p>
          )}
          <button className="text-button" onClick={() => onTab('products')}>
            {t.manage}
            <ArrowUpRight size={17} />
          </button>
        </section>
      </div>
      <section className="panel">
        <div className="panel-heading">
          <h2>{t.recentOrders}</h2>
          <button className="text-button" onClick={() => onTab('orders')}>
            {t.viewAll}
            <ArrowUpRight size={17} />
          </button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>{t.reference}</th>
                <th>{t.customer}</th>
                <th>{t.date}</th>
                <th>{t.status}</th>
                <th>{t.total}</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_orders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.reference.slice(0, 8)}</td>
                  <td>
                    <strong>{o.name}</strong>
                    <small>{o.email}</small>
                  </td>
                  <td>{o.created_at.slice(0, 10)}</td>
                  <td>
                    <span className={`badge ${o.status}`}>
                      {t[o.status as keyof Text] || o.status}
                    </span>
                  </td>
                  <td>{money(o.total, o.currency, t)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!stats.recent_orders.length && (
            <div className="empty">
              <ShoppingBag />
              <h3>{t.empty}</h3>
              <p>{t.emptyHint}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
