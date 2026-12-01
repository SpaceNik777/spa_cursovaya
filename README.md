# SPA Интернет-магазин (курсовая работа)

SPA (single-page application) — «одностраничное приложение»: браузер загружает
одно HTML-приложение, а переключение между 9 страницами-экранами (каталог,
карточка товара, заказы, личный кабинет и т.д.) выполняется на клиенте через
маршрутизатор без перезагрузки страницы.

Интернет-магазин: каталог товаров с фильтрами, сортировкой и пагинацией,
оформление и отмена заказов, личный кабинет и админ-панель управления товарами.
Работает с mock-API (`frontend/mock-server`), контракт которого совпадает
с конвенциями бэкенда E-Commerce Microservices (`/api/...`, camelCase) —
при появлении нужных эндпоинтов в реальном бэкенде достаточно сменить цель прокси
в `frontend/webpack.config.js`.

## Технологии

- React 18 + TypeScript (strict)
- Webpack 5: отдельные сборки dev/prod, оптимизация (Terser, CssMinimizer, splitChunks, contenthash, runtimeChunk)
- RTK Query (@reduxjs/toolkit) — весь слой API
- react-router-dom v7 — маршрутизация с защитой маршрутов
- MUI — библиотека компонентов, SCSS — препроцессор

## Ролевая модель

| Роль | Возможности |
|---|---|
| Гость | Просмотр каталога и карточек товаров; при попытке заказа — редирект на страницу входа |
| Клиент | Регистрация и вход, каталог с фильтрами/сортировкой/пагинацией, детальная страница товара, оформление заказа, отмена своего заказа, архив заказов, личный кабинет (обновление профиля) |
| Администратор | Всё то же + создание/редактирование/удаление товаров и раздел «Управление товарами» в меню |

Роль приходит с сервера при входе и хранится в Redux; интерфейс (меню и кнопки)
подстраивается под роль.

## Соответствие заданию

Все пункты задания закрыты:

- ~8 страниц SPA: главная, регистрация, вход, 404, личный кабинет, каталог, детальная страница товара, создание/редактирование (только админ), заказы
- RTK Query, защита маршрутов и редирект на авторизацию, защита по ролям
- Фильтры, сортировка и пагинация на GET-запросе списка товаров
- CRUD сущности: создание, получение (список/детально), обновление, удаление товара
- Зависимость интерфейса от роли (меню модерации у админа)
- React 18, Webpack с делением на dev/prod и оптимизацией сборки
- TS, ESLint (flat config) + Prettier, скрипты `lint`, `lint:fix`, `type-check`, `format`
- Настроена работа с SVG и препроцессором SCSS
- Библиотека готовых компонентов: MUI

## Архитектура

Схема работы приложения в рантайме: SPA в браузере общается с API только через
RTK Query, webpack-dev-server проксирует `/api` на mock-сервер, который держит
данные в памяти.

![Архитектура приложения](docs/diagrams/architecture.svg)

Поток авторизации (пример последовательности):

![Поток авторизации](docs/diagrams/auth-flow.svg)

## Структура проекта

Код организован по слоям (FSD-подход): `app` собирает приложение, страницы и
виджеты пользуются фичами, фичи — сущностями и `shared`. Зависимости направлены
строго вниз: `shared` ни от кого не зависит.

![Слои проекта](docs/diagrams/structure.svg)

Исходники диаграмм (Mermaid) лежат рядом в `docs/diagrams/*.mmd` — при
изменении архитектуры их можно отредактировать и перерендерить.

Дерево папок:

```text
spa_cursovaya/
├─ frontend/
│  ├─ mock-server/        Express API: авторизация, товары, заказы
│  ├─ public/             index.html (шрифты, div#root)
│  └─ src/
│     ├─ app/             App, store (Redux), router (все маршруты)
│     ├─ pages/           MainPage, CatalogPage, ProductDetailPage, OrdersPage,
│     │                   ProfilePage, LoginPage, RegisterPage, ProductEditPage,
│     │                   NotFoundPage
│     ├─ widgets/         Layout, Header, Footer, AuthLayout
│     ├─ features/        auth (сессия, guards), products, orders, users
│     ├─ entities/        product, order, user — типы и UI-компоненты
│     └─ shared/          config, api/baseApi, lib/ (token, errors, format,
│                         redux), ui/ (theme, FeedbackSnackbar)
├─ docs/
│  ├─ diagrams/           SVG-диаграммы + исходники Mermaid (*.mmd)
│  └─ screenshots/        скриншоты страниц для README
└─ README.md
```

## Запуск

```bash
cd frontend
npm install
npm run mock    # терминал 1 — mock API на http://localhost:4000
npm start       # терминал 2 — SPA на http://localhost:3000
```

Проверки: `npm run lint`, `npm run type-check`, `npm run build` (продакшн-сборка).

Тестовые учётные записи:

- Администратор: `admin@shop.local` / `admin123`
- Клиент: `user@shop.local` / `user123`

## Скриншоты страниц

Все 9 страниц приложения:

1. Главная страница:

![Главная страница](docs/screenshots/main-page.png)

2. Каталог (фильтры, сортировка, пагинация):

![Каталог](docs/screenshots/catalog-page.png)

3. Детальная страница товара:

![Детальная страница товара](docs/screenshots/product-detail-page.png)

4. Вход:

![Вход](docs/screenshots/login-page.png)

5. Регистрация:

![Регистрация](docs/screenshots/register-page.png)

6. Заказы (клиент):

![Заказы](docs/screenshots/orders-page.png)

7. Личный кабинет (клиент):

![Личный кабинет](docs/screenshots/profile-page.png)

8. Создание/редактирование товара (только администратор):

![Управление товарами](docs/screenshots/product-edit-page.png)

9. Страница ошибки 404:

![404](docs/screenshots/not-found-page.png)
