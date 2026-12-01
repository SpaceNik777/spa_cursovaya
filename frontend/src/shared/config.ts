// Базовый префикс API. Все запросы RTK Query строятся относительно него,
// например итоговый путь будет '/api/products'. В dev-режиме webpack-dev-server
// проксирует всё, что начинается с '/api', на mock-сервер (localhost:4000),
// поэтому SPA и API находятся «на одном домене» и CORS не возникает.
export const API_BASE_URL = '/api';
