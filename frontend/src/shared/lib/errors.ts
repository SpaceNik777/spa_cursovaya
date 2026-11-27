import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

const isFetchBaseQueryError = (error: unknown): error is FetchBaseQueryError =>
  typeof error === 'object' && error !== null && 'status' in error;

const isErrorWithMessage = (error: unknown): error is { message: string } =>
  typeof error === 'object' && error !== null && 'message' in error;

export const getErrorMessage = (error: unknown): string => {
  if (isFetchBaseQueryError(error)) {
    const data = error.data;
    if (typeof data === 'object' && data !== null && 'message' in data) {
      return String((data as { message: unknown }).message);
    }
    return `Ошибка запроса (${error.status})`;
  }
  if (isErrorWithMessage(error)) {
    return error.message;
  }
  return 'Неизвестная ошибка';
};
