// Точка входа SPA: связывает HTML (<div id="root">) с React-приложением.
// createRoot — API React 18 (в 17-й версии был рендер через ReactDOM.render).

import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app';

// Находим div#root из public/index.html
const container = document.getElementById('root');
// «!» — говорим TypeScript: контейнер точно существует (он в нашем index.html)
const root = createRoot(container!);

// Монтируем дерево компонентов в DOM. Дальше всё рендерит <App />
root.render(<App />);
