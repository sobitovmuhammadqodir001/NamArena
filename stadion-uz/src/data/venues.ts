export type Venue = {
  id: string; name: string; district: string; address: string;
  latitude: number; longitude: number; players: string; surface: string;
  price: number | null; phone: string | null; features: string[];
  description: string; demo: boolean;
};

// Illustrative marker locations only. Replace with owner-approved records before launch.
export const venues: Venue[] = [
  {
    id: 'demo-markaz', name: 'Markaziy maydon · namuna', district: 'Namangan shahri',
    address: 'Namangan shahri (aniq manzil kiritiladi)', latitude: 40.9983, longitude: 71.6726,
    players: '5 × 5', surface: 'Sun’iy qoplama', price: null, phone: null,
    features: ['Yoritish', 'Kiyinish xonasi', 'Avtoturargoh'],
    description: 'Maydon egasi tasdiqlagan fotosurat, narx va jadval shu yerda ko‘rsatiladi.', demo: true,
  },
  {
    id: 'demo-shimol', name: 'Shimoliy maydon · namuna', district: 'Namangan shahri',
    address: 'Namangan shahri (aniq manzil kiritiladi)', latitude: 41.0162, longitude: 71.6570,
    players: '6 × 6', surface: 'Sun’iy qoplama', price: null, phone: null,
    features: ['Yoritish', 'Dush'],
    description: 'Bu sinov kartasi. Haqiqiy maydon ma’lumotlari tasdiqlangach almashtiriladi.', demo: true,
  },
  {
    id: 'demo-janub', name: 'Janubiy maydon · namuna', district: 'Namangan shahri',
    address: 'Namangan shahri (aniq manzil kiritiladi)', latitude: 40.9830, longitude: 71.6902,
    players: '7 × 7', surface: 'Tabiiy qoplama', price: null, phone: null,
    features: ['Yoritish', 'Avtoturargoh'],
    description: 'Bu sinov kartasi. Haqiqiy maydon ma’lumotlari tasdiqlangach almashtiriladi.', demo: true,
  },
];

export const formatPrice = (price: number | null, language: 'uz' | 'ru' | 'en' = 'uz') =>
  price === null ? ({ uz: 'Narx kiritilmagan', ru: 'Цена не указана', en: 'Price not listed' })[language]
    : `${new Intl.NumberFormat(({ uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US' })[language]).format(price)} ${({ uz: 'so‘m / soat', ru: 'сум / час', en: 'UZS / hour' })[language]}`;

export const demoSlots = ['08:00', '10:00', '12:00', '16:00', '18:00', '20:00'];

export function upcomingDates(count = 7, language: 'uz' | 'ru' | 'en' = 'uz') {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value);
  const base = Date.UTC(get('year'), get('month') - 1, get('day'));
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(base + i * 86400000);
    return {
      value: d.toISOString().slice(0, 10), day: d.getUTCDate().toString(),
      weekday: new Intl.DateTimeFormat(({ uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US' })[language], { weekday: 'short', timeZone: 'UTC' }).format(d),
    };
  });
}
