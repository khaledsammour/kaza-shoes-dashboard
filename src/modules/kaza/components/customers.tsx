import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, ArrowRight } from 'lucide-react';
import { api, read } from '../services/api';
import type { Text } from '../locales/messages';
import type { PageData } from '../types';

type Customer = {
  id: number;
  name: string | null;
  email: string | null;
  country_code: string | null;
  phone: string | null;
  preferred_size: string | null;
  black_list: boolean;
  orders_count: number;
  created_at: string;
};

export function Customers({ t }: { t: Text }) {
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const users = useQuery({
    queryKey: ['users', page, search],
    queryFn: () =>
      read<PageData<Customer>>(
        '/users?page=' + page + '&q=' + encodeURIComponent(search),
      ),
  });
  const change = useMutation({
    mutationFn: (customer: Customer) =>
      api.patch('/users/' + customer.id + '/blacklist', {
        black_list: !customer.black_list,
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['users'] }),
  });
  return (
    <section className="panel catalog-panel">
      <div className="table-toolbar">
        <h2>
          {t.customers} <span className="count">{users.data?.total ?? 0}</span>
        </h2>
        <form
          className="search-field"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSearch(
              String(new FormData(e.currentTarget).get('q') ?? '').trim(),
            );
          }}
        >
          <Search size={17} />
          <input name="q" placeholder={t.customerSearch} />
          <button type="submit" aria-label={t.customerSearch}>
            <ArrowRight size={17} />
          </button>
        </form>
      </div>
      {users.isPending ? (
        <div className="loading-panel">{t.loading}</div>
      ) : users.isError ? (
        <div className="empty">
          <p>{t.error}</p>
          <button
            className="secondary"
            type="button"
            onClick={() => void users.refetch()}
          >
            {t.retry}
          </button>
        </div>
      ) : (
        <>
          {change.isError && (
            <p role="alert" className="error">
              {t.error}
            </p>
          )}
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t.customer}</th>
                  <th>{t.date}</th>
                  <th>{t.size}</th>
                  <th>{t.orders}</th>
                  <th>{t.status}</th>
                  <th>{t.actions}</th>
                </tr>
              </thead>
              <tbody>
                {users.data.data.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.name || '#' + user.id}</strong>
                      <small>
                        <bdi>
                          {user.email ??
                            (user.country_code ?? '') + (user.phone ?? '')}
                        </bdi>
                      </small>
                    </td>
                    <td>{user.created_at.slice(0, 10)}</td>
                    <td>{user.preferred_size ?? '—'}</td>
                    <td>{user.orders_count}</td>
                    <td>
                      <span
                        className={
                          user.black_list ? 'badge cancelled' : 'badge good'
                        }
                      >
                        {user.black_list ? t.blocked : t.enabled}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="secondary"
                        disabled={change.isPending}
                        onClick={() => {
                          if (user.black_list || window.confirm(t.blockConfirm))
                            change.mutate(user);
                        }}
                      >
                        {user.black_list ? t.unblock : t.block}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!users.data.total && <div className="empty">{t.empty}</div>}
          </div>
          <div className="pagination">
            <span>
              {users.data.total} {t.records}
            </span>
            <div>
              <button
                type="button"
                className="secondary"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                {t.previous}
              </button>
              <span>
                {t.page} {page} / {users.data.last_page}
              </span>
              <button
                type="button"
                className="secondary"
                disabled={page >= users.data.last_page}
                onClick={() => setPage(page + 1)}
              >
                {t.next}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
