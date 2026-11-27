const priceFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

export const formatPrice = (price: number): string =>
  priceFormatter.format(price);

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export const formatDate = (isoDate: string): string =>
  dateFormatter.format(new Date(isoDate));
