import { money } from '../services/money';
import { clientEnv } from '../../../env/client';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  LayoutDashboard,
  Package,
  Layers,
  Tag,
  Ruler,
  ShoppingBag,
  LogOut,
  Plus,
  Search,
  ArrowUpRight,
  Pencil,
  Trash2,
  ArrowRight,
  LockKeyhole,
  RefreshCw,
  Menu,
  X,
} from 'lucide-react';
import { messages, type Language, type Text } from '../locales/messages';
import { api, read, errorMessage } from '../services/api';
import type {
  Tab,
  Entity,
  RecordData,
  PageData,
  Order,
  Stats,
  Lookups,
} from '../types';
import { RecordEditor } from '../components/record-editor';
import { Overview } from '../components/overview';
import { OrderDetail } from '../components/order-detail';
import { Customers } from '../components/customers';
const navigation = [
  { key: 'overview', icon: LayoutDashboard },
  { key: 'products', icon: Package },
  { key: 'categories', icon: Layers },
  { key: 'brands', icon: Tag },
  { key: 'size_sets', icon: Ruler },
  { key: 'orders', icon: ShoppingBag },
  { key: 'customers', icon: Users },
] as const;
export function AdminPage() {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem('kaza-admin-language') === 'ar' ? 'ar' : 'en',
  );
  const t = messages[language];
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>('overview');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [editor, setEditor] = useState<{ record: RecordData | null } | null>(
    null,
  );
  const [order, setOrder] = useState<Order | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('kaza-admin-language', language);
  }, [language]);
  const session = useQuery({
    queryKey: ['session'],
    queryFn: () => read<{ name: string; email: string }>('/auth/me'),
  });
  const stats = useQuery({
    queryKey: ['stats'],
    queryFn: () => read<Stats>('/dashboard'),
    enabled: !!session.data && tab === 'overview',
  });
  const lookups = useQuery({
    queryKey: ['lookups'],
    queryFn: () => read<Lookups>('/lookups'),
    enabled: !!session.data,
  });
  const catalog = useQuery({
    queryKey: ['records', tab, page, search],
    queryFn: () =>
      read<PageData<RecordData & Order>>(
        `/${tab}?page=${page}&q=${encodeURIComponent(search)}`,
      ),
    enabled: !!session.data && tab !== 'overview' && tab !== 'customers',
  });
  const languagePicker = (
    <select
      className="language-picker"
      aria-label={t.language}
      value={language}
      onChange={(e) => setLanguage(e.target.value as Language)}
    >
      <option value="en">English</option>
      <option value="ar">العربية</option>
    </select>
  );
  function navigate(next: Tab) {
    setTab(next);
    setPage(1);
    setSearch('');
    setMenu(false);
    setNotice('');
    setError('');
  }
  async function refresh() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['records'] }),
      queryClient.invalidateQueries({ queryKey: ['stats'] }),
      queryClient.invalidateQueries({ queryKey: ['lookups'] }),
    ]);
  }
  function saved() {
    setEditor(null);
    setOrder(null);
    setNotice(t.saved);
    void refresh();
  }
  if (session.isPending)
    return (
      <div className="loading-screen">
        <img className="wordmark" src="/logo-dark.svg" alt="Kaza Shoes" />
        <p>{t.loading}</p>
      </div>
    );
  if (!session.data)
    return (
      <div className="login-page">
        <aside>
          <img className="wordmark" src="/logo-white.svg" alt="Kaza Shoes" />
          <div>
            <span className="eyebrow">{t.workspace}</span>
            <h1>{t.welcome}</h1>
            <p>{t.overviewHint}</p>
          </div>
          <span className="login-bottom">
            <LockKeyhole size={16} />
            {t.secure}
          </span>
        </aside>
        <main>
          <div className="login-language">{languagePicker}</div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError('');
              try {
                await api.post(
                  '/auth/login',
                  Object.fromEntries(new FormData(e.currentTarget)),
                );
                await queryClient.invalidateQueries({ queryKey: ['session'] });
              } catch (err) {
                setError(errorMessage(err, t.error));
              } finally {
                setBusy(false);
              }
            }}
          >
            <span className="login-icon">
              <LockKeyhole />
            </span>
            <h2>{t.loginTitle}</h2>
            <p className="muted">{t.loginHint}</p>
            <label>
              {t.email}
              <input
                required
                type="email"
                name="email"
                autoComplete="username"
              />
            </label>
            <label>
              {t.password}
              <input
                required
                type="password"
                name="password"
                autoComplete="current-password"
              />
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="primary" disabled={busy}>
              {busy ? t.loading : t.login}
              <ArrowRight size={18} />
            </button>
          </form>
        </main>
      </div>
    );
  return (
    <div className="admin-shell">
      <aside className={`sidebar ${menu ? 'expanded' : ''}`}>
        <div className="sidebar-brand">
          <img className="wordmark" src="/logo-white.svg" alt="Kaza Shoes" />
          <span className="admin-label">{t.admin}</span>
          <button
            className="mobile-only icon-button"
            onClick={() => setMenu(false)}
            aria-label={t.close}
          >
            <X />
          </button>
        </div>
        <span className="sidebar-caption">{t.workspace}</span>
        <nav>
          {navigation.map((item) => (
            <button
              key={item.key}
              className={tab === item.key ? 'active' : ''}
              onClick={() => navigate(item.key)}
            >
              <item.icon size={19} />
              {t[item.key]}
              {tab === item.key && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <a
            href={clientEnv.PUBLIC_STOREFRONT_URL}
            target="_blank"
            rel="noreferrer"
          >
            {t.openStore}
            <ArrowUpRight size={16} />
          </a>
          <div className="admin-profile">
            <span className="avatar">{session.data.name.slice(0, 1)}</span>
            <div>
              <strong>{session.data.name}</strong>
              <small>{session.data.email}</small>
            </div>
          </div>
          <button
            onClick={async () => {
              try {
                await api.post('/auth/logout');
                queryClient.setQueryData(['session'], null);
                queryClient.removeQueries({ queryKey: ['records'] });
                queryClient.removeQueries({ queryKey: ['stats'] });
                queryClient.removeQueries({ queryKey: ['lookups'] });
              } catch (err) {
                setError(errorMessage(err, t.error));
              }
            }}
          >
            <LogOut size={17} />
            {t.logout}
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div>
            <button
              className="mobile-only icon-button"
              aria-label={t.workspace}
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
            <span className="breadcrumb">
              {t.admin}
              <span>/</span>
              <strong>{t[tab]}</strong>
            </span>
          </div>
          <div>
            {languagePicker}
            <span className="online-dot" />
            <span className="topbar-name">{session.data.name}</span>
          </div>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <span className="eyebrow">{t.workspace}</span>
              <h1>{tab === 'overview' ? t.welcome : t[tab]}</h1>
              <p>
                {tab === 'overview'
                  ? t.overviewHint
                  : tab === 'orders'
                    ? t.ordersHint
                    : tab === 'customers'
                      ? t.customersHint
                      : t.catalogHint}
              </p>
            </div>
            {tab !== 'overview' && tab !== 'orders' && tab !== 'customers' && (
              <button
                className="primary"
                disabled={!lookups.data}
                onClick={() => setEditor({ record: null })}
              >
                <Plus size={18} />
                {t.add}
              </button>
            )}
          </div>
          {notice && (
            <div className="success" role="status">
              {notice}
            </div>
          )}
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          {tab === 'customers' ? (
            <Customers t={t} />
          ) : (tab === 'overview' ? stats.isError : catalog.isError) ? (
            <div className="empty">
              <p>{t.error}</p>
              <button className="secondary" onClick={() => void refresh()}>
                <RefreshCw size={16} />
                {t.retry}
              </button>
            </div>
          ) : (tab === 'overview' ? stats.isPending : catalog.isPending) ? (
            <div className="panel loading-panel">{t.loading}</div>
          ) : tab === 'overview' && stats.data ? (
            <Overview stats={stats.data} t={t} onTab={navigate} />
          ) : (
            catalog.data && (
              <section className="panel catalog-panel">
                <div className="table-toolbar">
                  <h2>
                    {t[tab]}
                    <span className="count">{catalog.data.total}</span>
                  </h2>
                  {tab !== 'orders' && (
                    <form
                      className="search-field"
                      onSubmit={(e) => {
                        e.preventDefault();
                        setPage(1);
                        setSearch(
                          String(new FormData(e.currentTarget).get('q') || ''),
                        );
                      }}
                    >
                      <Search size={17} />
                      <input key={tab} name="q" placeholder={t.search} />
                      <button aria-label={t.search}>
                        <ArrowRight size={17} />
                      </button>
                    </form>
                  )}
                </div>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        {tab === 'orders' ? (
                          <>
                            <th>{t.reference}</th>
                            <th>{t.customer}</th>
                            <th>{t.date}</th>
                            <th>{t.status}</th>
                            <th>{t.total}</th>
                          </>
                        ) : (
                          <>
                            <th>{t.name}</th>
                            {tab === 'products' ? (
                              <>
                                <th>{t.sku}</th>
                                <th>{t.price}</th>
                                <th>{t.stock}</th>
                                <th>{t.status}</th>
                              </>
                            ) : (
                              <th>{tab === 'size_sets' ? t.sizes : t.slug}</th>
                            )}
                          </>
                        )}
                        <th>{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {catalog.data.data.map((row) => (
                        <tr key={row.id}>
                          {tab === 'orders' ? (
                            <>
                              <td>#{row.reference.slice(0, 8)}</td>
                              <td>
                                <strong>{row.name}</strong>
                                <small>{row.email}</small>
                              </td>
                              <td>{row.created_at.slice(0, 10)}</td>
                              <td>
                                <span className={`badge ${row.status}`}>
                                  {t[row.status as keyof Text] || row.status}
                                </span>
                              </td>
                              <td>{money(row.total, row.currency, t)}</td>
                            </>
                          ) : (
                            <>
                              <td>
                                <div className="product-cell">
                                  <span className="product-thumb">
                                    {tab === 'products' ? (
                                      <img
                                        alt=""
                                        src={
                                          row.image_url ||
                                          `/images/shoe-${row.image_index}.webp`
                                        }
                                      />
                                    ) : tab === 'size_sets' ? (
                                      <Ruler size={24} />
                                    ) : (
                                      <Layers size={24} />
                                    )}
                                  </span>
                                  <div>
                                    <strong>
                                      {language === 'ar'
                                        ? row.name_ar || row.name
                                        : row.name_en || row.name}
                                    </strong>
                                    <small>#{row.id}</small>
                                  </div>
                                </div>
                              </td>
                              {tab === 'products' ? (
                                <>
                                  <td className="shoe-number">{row.sku}</td>
                                  <td>
                                    {money(row.price ?? 0, row.currency, t)}
                                    {row.currency !== 'JOD' && (
                                      <small className="badge warning">
                                        {t.reviewPrice}
                                      </small>
                                    )}
                                  </td>
                                  <td>
                                    <span
                                      className={`badge ${(row.stock_quantity || 0) <= 5 ? 'warning' : 'good'}`}
                                    >
                                      {row.stock_quantity}
                                    </span>
                                  </td>
                                  <td>
                                    <span
                                      className={`visibility-dot ${row.active ? 'enabled' : ''}`}
                                    />
                                    {row.active ? t.active : t.cancelled}
                                  </td>
                                </>
                              ) : (
                                <td>
                                  {tab === 'size_sets'
                                    ? row.sizes?.join(', ')
                                    : row.slug}
                                </td>
                              )}
                            </>
                          )}
                          <td>
                            <div className="row-actions">
                              <button
                                className="icon-button"
                                aria-label={t.edit}
                                onClick={() =>
                                  tab === 'orders'
                                    ? setOrder(row)
                                    : setEditor({ record: row })
                                }
                              >
                                <Pencil size={16} />
                              </button>
                              {tab !== 'orders' && (
                                <button
                                  className="icon-button danger"
                                  aria-label={t.delete}
                                  onClick={async () => {
                                    if (!window.confirm(t.deleteConfirm))
                                      return;
                                    setError('');
                                    try {
                                      await api.delete(`/${tab}/${row.id}`);
                                      setNotice(t.deleted);
                                      void refresh();
                                    } catch (err) {
                                      setError(errorMessage(err, t.error));
                                    }
                                  }}
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {catalog.data.data.length === 0 && (
                    <div className="empty">
                      <Package />
                      <h3>{t.empty}</h3>
                      <p>{t.emptyHint}</p>
                    </div>
                  )}
                </div>
                <div className="pagination">
                  <span>
                    {catalog.data.total} {t.records}
                  </span>
                  <div>
                    <button
                      className="secondary"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                    >
                      {t.previous}
                    </button>
                    <span>
                      {t.page} {page} / {catalog.data.last_page}
                    </span>
                    <button
                      className="secondary"
                      disabled={page >= catalog.data.last_page}
                      onClick={() => setPage(page + 1)}
                    >
                      {t.next}
                    </button>
                  </div>
                </div>
              </section>
            )
          )}
        </main>
        <footer className="workspace-footer">
          <span>Kaza Shoes</span>
          <span>{t.secure}</span>
        </footer>
      </div>
      {editor && lookups.data && (
        <RecordEditor
          entity={tab as Entity}
          record={editor.record}
          lookups={lookups.data}
          t={t}
          onClose={() => setEditor(null)}
          onSaved={saved}
        />
      )}
      {order && (
        <OrderDetail
          order={order}
          t={t}
          onClose={() => setOrder(null)}
          onSaved={saved}
        />
      )}
    </div>
  );
}
