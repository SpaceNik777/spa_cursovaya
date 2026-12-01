// Унифицированное извлечение текста ошибки из ответа RTK Query.
// Ошибки RTK Query бывают двух видов:
//  1) FetchBaseQueryError — ответ сервера пришёл с кодом не 2xx.
//     Такой объект гарантированно содержит поле status, а в data
//     наш mock-сервер кладёт { message: 'текст ошибки' }.
//  2) Ошибки самого запроса (сеть) — обычные объекты с полем message.
// Эти функции-«guard» проверяют структуру и сужают тип TypeScript'а.

import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

// Проверяем, что это именно ошибка HTTP-ответа (есть поле status)
const isFetchBaseQueryError = (error: unknown): error is FetchBaseQueryError =>
  typeof error === 'object' && error !== null && 'status' in error;

// Проверяем, что в объекте есть строковое поле message
const isErrorWithMessage = (error: unknown): error is { message: string } =>
  typeof error === 'object' && error !== null && 'message' in error;

// Главная функция: принимает неизвестную ошибку и возвращает
// готовый текст для показа пользователю через Alert/Snackbar.
export const getErrorMessage = (error: unknown): string => {
  if (isFetchBaseQueryError(error)) {
    const data = error.data;
    // Если сервер вернул JSON с полем message — показываем его
    if (typeof data === 'object' && data !== null && 'message' in data) {
      return String((data as { message: unknown }).message);
    }
    // Иначе показываем хотя бы HTTP-статус (404, 500...)
    return `Ошибка запроса (${error.status})`;
  }
  if (isErrorWithMessage(error)) {
    return error.message;
  }
  return 'Неизвестная ошибка';
};
