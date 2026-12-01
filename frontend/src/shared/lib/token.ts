// Работа с JWT-токеном в localStorage.
// Токен выдаёт сервер при login/register. Храним в localStorage, чтобы
// сессия переживала перезагрузку страницы (Redux-стор обнуляется при F5,
// а localStorage — нет).

const TOKEN_KEY = 'ecom_token';

// Читаем токен (например, чтобы приложить его к запросу)
export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

// Сохраняем токен сразу после успешного входа/регистрации
export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

// Удаляем токен при выходе или когда сервер ответил «токен недействителен»
export const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};
