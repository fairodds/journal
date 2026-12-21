// Календарь Израиля для «Открытия дня»: дата и час по Asia/Jerusalem; «вчера» — предыдущая календарная дата (не минус 24 часа).
export const TZ = 'Asia/Jerusalem';
const fmt = new Intl.DateTimeFormat('en-CA', {timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'});
const parts = ms => Object.fromEntries(fmt.formatToParts(new Date(ms)).map(p => [p.type, p.value]));
export const dayKey = ts => { const p = parts(ts * 1000); return `${p.year}-${p.month}-${p.day}`; };
export const hourIL = ts => +parts(ts * 1000).hour;
export const prevDay = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10); };
