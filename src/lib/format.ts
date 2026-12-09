const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const MONTHS_LONG = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/** `1250000` -> `Rp1.250.000` */
export function formatRupiah(value: number, options: { symbol?: boolean } = {}): string {
  const { symbol = true } = options;
  const rounded = Math.round(Math.abs(value));
  const grouped = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const sign = value < 0 ? '-' : '';
  return `${sign}${symbol ? 'Rp' : ''}${grouped}`;
}

/** `1250000` -> `1,3 jt` — used inside charts and tight spaces. */
export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}${trim(abs / 1_000_000_000)} M`;
  if (abs >= 1_000_000) return `${sign}${trim(abs / 1_000_000)} jt`;
  if (abs >= 1_000) return `${sign}${trim(abs / 1_000)} rb`;
  return `${sign}${Math.round(abs)}`;
}

function trim(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return rounded.toString().replace('.', ',');
}

/** Local calendar day as `YYYY-MM-DD`. */
export function isoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function addDays(iso: string, days: number): string {
  const date = parseISO(iso);
  date.setDate(date.getDate() + days);
  return isoDate(date);
}

/** The last `count` days ending today, oldest first. */
export function lastDays(count: number): string[] {
  const today = isoDate();
  return Array.from({ length: count }, (_, index) => addDays(today, index - (count - 1)));
}

export function isSameMonth(iso: string, reference: Date = new Date()): boolean {
  const date = parseISO(iso);
  return date.getFullYear() === reference.getFullYear() && date.getMonth() === reference.getMonth();
}

/** Local month identifier as `YYYY-MM`. */
export function monthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, '0')}`;
}

export function monthKeyToDate(key: string): Date {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, 1);
}

export function shiftMonthKey(key: string, offset: number): string {
  const date = monthKeyToDate(key);
  return monthKey(new Date(date.getFullYear(), date.getMonth() + offset, 1));
}

/** `2026-12` -> `Desember 2026` */
export function formatMonthKey(key: string): string {
  return formatMonthYear(monthKeyToDate(key));
}

export function formatDayLabel(iso: string): string {
  const today = isoDate();
  if (iso === today) return 'Hari ini';
  if (iso === addDays(today, -1)) return 'Kemarin';
  const date = parseISO(iso);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatWeekday(iso: string): string {
  return DAYS_SHORT[parseISO(iso).getDay()];
}

export function formatMonthYear(date: Date = new Date()): string {
  return `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateFull(iso: string): string {
  const date = parseISO(iso);
  return `${date.getDate()} ${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}
