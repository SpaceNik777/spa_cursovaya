// Единое форматирование цен и дат для всего приложения.
// Intl — встроенный в браузер API локализации: он сам подставляет
// символ валюты, пробелы в разрядах и русские названия месяцев.

const priceFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0, // без копеек: «89 990 ₽» вместо «89 990,00 ₽»
});

// 89990 -> «89 990 ₽»
export const formatPrice = (price: number): string =>
  priceFormatter.format(price);

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

// ISO-строка с сервера -> «27 ноября 2026 г.»
export const formatDate = (isoDate: string): string =>
  dateFormatter.format(new Date(isoDate));
