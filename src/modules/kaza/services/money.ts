import type { Text } from '../locales/messages';

export function money(value: number, currency: string, t: Text) {
  const jod = currency === 'JOD';
  const number = value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: jod ? 3 : 2,
  });
  return [number, jod ? t.currency : currency].join(' ');
}
