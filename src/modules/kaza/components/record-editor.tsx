import { useEffect, useRef, useState } from 'react';
import { X, UploadCloud, Save } from 'lucide-react';
import type { Entity, RecordData, Lookups } from '../types';
import type { Text } from '../locales/messages';
import { api, errorMessage } from '../services/api';
export function RecordEditor({
  entity,
  record,
  lookups,
  t,
  onClose,
  onSaved,
}: {
  entity: Entity;
  record: RecordData | null;
  lookups: Lookups;
  t: Text;
  onClose: () => void;
  onSaved: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [imageUrl, setImageUrl] = useState(record?.image_url || '');
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const [sizes, setSizes] = useState(record?.sizes?.join('\n') ?? '');
  const review = record?.currency === 'SAR';
  const product = entity === 'products';
  const sizeSet = entity === 'size_sets';
  const textField = (key: string, label: string, required = true) => (
    <label key={key}>
      {label}
      <input
        name={key}
        defaultValue={String(record?.[key as keyof RecordData] ?? '')}
        required={required}
        maxLength={200}
      />
    </label>
  );
  return (
    <dialog ref={dialog} onCancel={onClose} className="editor">
      <header>
        <div>
          <span className="eyebrow">{t[entity]}</span>
          <h2>{record ? t.edit : t.add}</h2>
        </div>
        <button
          type="button"
          className="icon-button"
          aria-label={t.close}
          onClick={onClose}
        >
          <X />
        </button>
      </header>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError('');
          const form = new FormData(e.currentTarget);
          const body: Record<string, unknown> = Object.fromEntries(form);
          if (sizeSet)
            body.sizes = String(body.sizes)
              .split('\n')
              .map((x) => x.trim())
              .filter(Boolean);
          if (product) {
            for (const field of [
              'price',
              'stock_quantity',
              'dispatch_days',
              'image_index',
              'brand_id',
              'category_id',
            ])
              body[field] = Number(body[field]);
            body.currency = 'JOD';
            body.old_price = body.old_price ? Number(body.old_price) : null;
            body.sizes = String(body.sizes)
              .split('\n')
              .map((x) => x.trim())
              .filter(Boolean);
            body.active = form.has('active');
            body.image_url = imageUrl || null;
          }
          try {
            if (record) await api.put(`/${entity}/${record.id}`, body);
            else await api.post(`/${entity}`, body);
            onSaved();
          } catch (err) {
            setError(errorMessage(err, t.error));
          } finally {
            setBusy(false);
          }
        }}
      >
        {review && (
          <p role="alert" className="error">
            {t.reviewHint}
          </p>
        )}
        <div className="form-grid">
          {sizeSet ? (
            textField('name', t.name)
          ) : (
            <>
              {textField('slug', t.slug)}
              {(['en', 'ar', 'ru', 'es'] as const).map((lang) =>
                textField(`name_${lang}`, t[`name_${lang}`]),
              )}
            </>
          )}
          {sizeSet && (
            <label className="span-all">
              {t.sizes}
              <textarea
                name="sizes"
                required
                defaultValue={record?.sizes?.join('\n')}
              />
            </label>
          )}
          {product && (
            <>
              {textField('sku', t.sku)}
              {(['en', 'ar', 'es', 'ru'] as const).map((lang) => (
                <label className="span-all" key={lang}>
                  {t[`description_${lang}`]}
                  <textarea
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    name={`description_${lang}`}
                    maxLength={1500}
                    defaultValue={record?.[`description_${lang}`] ?? ''}
                  />
                </label>
              ))}
              {(['brand_id', 'category_id'] as const).map((key) => (
                <label key={key}>
                  {t[key]}
                  <select
                    name={key}
                    required
                    defaultValue={record?.[key] || ''}
                  >
                    <option value="">{t.select}</option>
                    {lookups[key === 'brand_id' ? 'brands' : 'categories'].map(
                      (item) => (
                        <option key={item.id} value={item.id}>
                          {item.name_en}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              ))}
              {(
                [
                  'price',
                  'old_price',
                  'stock_quantity',
                  'dispatch_days',
                  'image_index',
                ] as const
              ).map((key) => (
                <label key={key}>
                  {t[key === 'price' ? 'price' : key]}
                  <input
                    name={key}
                    type="number"
                    min={key === 'price' ? 0.001 : 0}
                    max={
                      key === 'image_index'
                        ? 7
                        : key === 'dispatch_days'
                          ? 365
                          : 9999999
                    }
                    step={key.includes('price') ? '0.001' : '1'}
                    required={key !== 'old_price'}
                    defaultValue={
                      review && key.includes('price')
                        ? ''
                        : (record?.[key] ??
                          (key === 'dispatch_days'
                            ? 2
                            : key === 'old_price'
                              ? ''
                              : 0))
                    }
                  />
                </label>
              ))}
              <label className="span-all">
                {t.preset}
                <select
                  value=""
                  onChange={(e) => {
                    const preset = lookups.size_sets.find(
                      (item) => item.id === Number(e.target.value),
                    );
                    if (preset?.sizes) setSizes(preset.sizes.join('\n'));
                  }}
                >
                  <option value="">{t.select}</option>
                  {lookups.size_sets.map((set) => (
                    <option key={set.id} value={set.id}>
                      {set.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="span-all">
                {t.sizesLabel}
                <textarea
                  required
                  name="sizes"
                  value={sizes}
                  onChange={(e) => setSizes(e.target.value)}
                />
              </label>
              <label className="span-all">
                {t.image_url}
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </label>
              <label className="upload-control span-all">
                <UploadCloud size={22} />
                <span>
                  {t.upload}
                  <small>{t.imageHint}</small>
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busy}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setBusy(true);
                    setError('');
                    const data = new FormData();
                    data.set('image', file);
                    try {
                      setImageUrl(
                        (
                          await api.post<{ data: { url: string } }>(
                            '/uploads',
                            data,
                          )
                        ).data.data.url,
                      );
                    } catch (err) {
                      setError(errorMessage(err, t.error));
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
              <label className="check-label span-all">
                <input
                  type="checkbox"
                  name="active"
                  defaultChecked={record?.active ?? true}
                />
                {t.active}
              </label>
            </>
          )}
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <footer>
          <button type="button" className="secondary" onClick={onClose}>
            {t.cancel}
          </button>
          <button disabled={busy} className="primary">
            <Save size={16} />
            {busy ? t.loading : t.save}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
