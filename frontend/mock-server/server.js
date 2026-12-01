// MOCK-API-СЕРВЕР курсовой работы (Express, порт 4000).
// Реализует в одном файле то, что в реальной архитектуре разделено
// на микросервисы: авторизация с ролями, каталог товаров, заказы.
// Контракт совпадает с бэкендом E-Commerce Microservices:
// префикс /api/..., camelCase, ошибки в JSON { message }.
// Состояние (пользователи, товары, заказы) хранится в памяти и
// сбрасывается при перезапуске — для демонстрации этого достаточно.

const express = require('express');
const crypto = require('crypto');

const app = express();
// express.json() разбирает JSON в теле запросов: после него
// в обработчиках доступен req.body
app.use(express.json());

const PORT = process.env.MOCK_PORT || 4000;
// Секрет для подписи токенов (в реальном проекте хранится в секретах)
const TOKEN_SECRET = 'ecom-mock-secret';
// Время жизни токена: 7 суток, затем сервер ответит 401
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// Генератор id: UUID v4 — уникальный идентификатор, как в реальных БД
const createId = () => crypto.randomUUID();

// Сидовые пользователи: два готовых аккаунта для демонстрации ролей.
// Пароли здесь хранятся в открытом виде, т.к. это учебный mock
// (в реальном проекте — только хеш пароля).
const users = [
  {
    id: createId(),
    email: 'admin@shop.local',
    username: 'admin',
    password: 'admin123',
    firstName: 'Админ',
    lastName: 'Админов',
    role: 'admin',
  },
  {
    id: createId(),
    email: 'user@shop.local',
    username: 'user',
    password: 'user123',
    firstName: 'Иван',
    lastName: 'Иванов',
    role: 'client',
  },
];

const productSeeds = [
  { name: 'Смартфон Pro Max 256GB', description: 'Флагманский смартфон с OLED-экраном и тройной камерой.', price: 89990, category: 'Электроника', stock: 12 },
  { name: 'Ноутбук UltraBook 14', description: 'Лёгкий ноутбук на 16 ГБ ОЗУ и SSD 512 ГБ.', price: 74990, category: 'Электроника', stock: 8 },
  { name: 'Беспроводные наушники AirSound', description: 'Наушники с активным шумоподавлением.', price: 14990, category: 'Электроника', stock: 30 },
  { name: 'Умные часы FitWatch', description: 'Часы с пульсометром и GPS.', price: 12990, category: 'Электроника', stock: 20 },
  { name: 'Планшет TabPro 11', description: 'Планшет с стилусом в комплекте.', price: 39990, category: 'Электроника', stock: 10 },
  { name: 'Механическая клавиатура TypeMax', description: 'Клавиатура с RGB-подсветкой и съёмным кабелем.', price: 7990, category: 'Электроника', stock: 25 },
  { name: 'Джинсы классические синие', description: 'Прямой крой, плотный деним.', price: 3990, category: 'Одежда', stock: 40 },
  { name: 'Худи оверсиз чёрное', description: 'Худи из плотного флиса на флисовой подкладке.', price: 4490, category: 'Одежда', stock: 35 },
  { name: 'Кроссовки RunFast', description: 'Беговые кроссовки с амортизацией.', price: 6990, category: 'Одежда', stock: 22 },
  { name: 'Куртка зимняя NorthWind', description: 'Утеплённая куртка до -25 градусов.', price: 11990, category: 'Одежда', stock: 15 },
  { name: 'Футболка базовая белая', description: '100% хлопок, свободный крой.', price: 1290, category: 'Одежда', stock: 60 },
  { name: 'Шарф вязаный серый', description: 'Тёплый шарф крупной вязки.', price: 1990, category: 'Одежда', stock: 28 },
  { name: 'Мастер и Маргарита', description: 'Роман Михаила Булгакова.', price: 690, category: 'Книги', stock: 45 },
  { name: 'Чистый код', description: 'Классика программирования от Роберта Мартина.', price: 1290, category: 'Книги', stock: 30 },
  { name: 'Краткая история времени', description: 'Стивен Хокинг о происхождении Вселенной.', price: 890, category: 'Книги', stock: 25 },
  { name: 'Грокаем алгоритмы', description: 'Иллюстрированное пособие по алгоритмам.', price: 1190, category: 'Книги', stock: 20 },
  { name: 'Дюна', description: 'Фрэнк Герберт, культовый фантастический роман.', price: 990, category: 'Книги', stock: 18 },
  { name: 'Кофемашина BaristaHome', description: 'Автоматическая кофемашина с капучинатором.', price: 34990, category: 'Дом и сад', stock: 7 },
  { name: 'Робот-пылесос CleanBot', description: 'Робот-пылесос с влажной уборкой.', price: 24990, category: 'Дом и сад', stock: 9 },
  { name: 'Набор кастрюль 5 предметов', description: 'Нержавеющая сталь, стеклянные крышки.', price: 8990, category: 'Дом и сад', stock: 14 },
  { name: 'Торшер Loft', description: 'Напольный светильник в стиле лофт.', price: 5490, category: 'Дом и сад', stock: 11 },
  { name: 'Гречневая подушка', description: 'Ортопедическая подушка с наполнителем из гречихи.', price: 2190, category: 'Дом и сад', stock: 33 },
  { name: 'Садовый шланг 20 м', description: 'Армированный шланг с распылителем.', price: 1790, category: 'Дом и сад', stock: 16 },
  { name: 'Диффузор ароматический', description: 'Аромадиффузор с набором масел.', price: 2590, category: 'Дом и сад', stock: 27 },
];

// ТОВАРЫ: сидовые данные — массив полей разворачивается в полноценные
// объекты с id и датой создания. createdAt «расставлен» в прошлое
// с шагом 36 часов, чтобы работала сортировка «сначала новые»
// и порядок каталога был стабильным.
const products = productSeeds.map((seed, index) => ({
  ...seed,
  id: createId(),
  createdAt: new Date(Date.now() - index * 36 * 60 * 60 * 1000).toISOString(),
}));

// ЗАКАЗЫ хранятся в памяти. Запись создаётся при POST /api/orders
// и живёт до перезапуска сервера.
const orders = [];

/* =====================  ТОКЕНЫ (аналог JWT)  =====================
 * Токен — это payload в base64url + подпись HMAC-SHA256:
 *   payload = { sub: id пользователя, role, exp: срок жизни }
 * Подделать payload без секрета нельзя: подпись не сойдётся.
 * Это упрощённая замена библиотеки jsonwebtoken без зависимостей. */

// Подпись строки секретом (base64url — компактный формат для URL/заголовков)
const hmac = (data) =>
  crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');

// Сборка токена: body.signature — то, что клиент отправит в Authorization
const createToken = (user) => {
  const payload = { sub: user.id, role: user.role, exp: Date.now() + TOKEN_TTL_MS };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${hmac(body)}`;
};

// Обратная операция: проверить подпись и срок, вернуть payload или null
const parseToken = (token) => {
  if (!token || typeof token !== 'string') return null;
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;
  // Сравнение подписей через timingSafeEqual — защита от атак по времени
  const a = Buffer.from(signature);
  const b = Buffer.from(hmac(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    // Токен просрочен — считаем его недействительным
    if (typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
};

// publicUser отдаёт наружу пользователя БЕЗ пароля —
// пароль никогда не покидает сервер
const publicUser = ({ id, email, username, firstName, lastName, role }) => ({
  id,
  email,
  username,
  firstName,
  lastName,
  role,
});

/* =====================  MIDDLEWARE  =====================
 * authenticate вызывается ПЕРЕД защищённым обработчиком:
 *  1) читает заголовок Authorization: Bearer <token>
 *  2) проверяет подпись и срок
 *  3) находит пользователя; если не нашёл — 401 и дальше запрос не идёт
 *  4) кладёт пользователя в req.user — следующие обработчики его читают */
const findUserByToken = (req) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = parseToken(token);
  if (!payload) return null;
  return users.find((u) => u.id === payload.sub) || null;
};

const authenticate = (req, res, next) => {
  const user = findUserByToken(req);
  if (!user) {
    return res.status(401).json({ message: 'Требуется авторизация' });
  }
  req.user = user;
  next();
};

// Двойная защита админ-эндпоинтов: сработает только после authenticate
// (у req.user уже есть роль). Клиент получит 403 «Доступ только для админа».
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ только для администратора' });
  }
  next();
};

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

app.get('/api/health', (_req, res) => {
  res.json({ status: 'healthy', mock: true, timestamp: new Date().toISOString() });
});

/* =====================  АВТОРИЗАЦИЯ  ===================== */

// Регистрация: валидация -> проверка уникальности email/username ->
// создание пользователя с ролью client -> сразу выдаём токен,
// чтобы пользователю не пришлось логиниться второй раз.
app.post('/api/auth/register', (req, res) => {
  const { email, username, password, firstName, lastName } = req.body || {};
  if (!isNonEmptyString(email) || !isNonEmptyString(username) || !isNonEmptyString(password)) {
    return res.status(400).json({ message: 'Email, имя пользователя и пароль обязательны' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Некорректный email' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Пароль должен быть не короче 6 символов' });
  }
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
  }
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(400).json({ message: 'Имя пользователя уже занято' });
  }
  const user = {
    id: createId(),
    email,
    username,
    password,
    firstName: isNonEmptyString(firstName) ? firstName : '',
    lastName: isNonEmptyString(lastName) ? lastName : '',
    role: 'client',
  };
  users.push(user);
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

// Вход: находим пользователя по email и сверяем пароль.
// Одинаковый текст ошибки для «нет такого» и «неверный пароль» —
// чтобы не подсказывать злоумышленнику, какой email существует.
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ message: 'Email и пароль обязательны' });
  }
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    return res.status(401).json({ message: 'Неверный email или пароль' });
  }
  res.json({ token: createToken(user), user: publicUser(user) });
});

// Профиль: authenticate кладёт req.user, поэтому «кто я» определяется
// ТОЛЬКО по токену — пользователь не может посмотреть чужой профиль
app.get('/api/auth/me', authenticate, (req, res) => {
  res.json(publicUser(req.user));
});

// Обновление профиля: меняем только разрешённые поля и следим,
// чтобы новый email/username не совпал с чужими
app.put('/api/auth/me', authenticate, (req, res) => {
  const { firstName, lastName, username, email } = req.body || {};
  if (!isNonEmptyString(firstName) || !isNonEmptyString(lastName)) {
    return res.status(400).json({ message: 'Имя и фамилия обязательны' });
  }
  if (isNonEmptyString(email)) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Некорректный email' });
    }
    if (users.some((u) => u.id !== req.user.id && u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ message: 'Email уже занят другим пользователем' });
    }
  }
  if (isNonEmptyString(username)) {
    if (users.some((u) => u.id !== req.user.id && u.username.toLowerCase() === username.toLowerCase())) {
      return res.status(400).json({ message: 'Имя пользователя уже занято' });
    }
  }
  req.user.firstName = firstName;
  req.user.lastName = lastName;
  if (isNonEmptyString(email)) req.user.email = email;
  if (isNonEmptyString(username)) req.user.username = username;
  res.json(publicUser(req.user));
});

app.get('/api/users', (_req, res) => {
  res.json(users.map(publicUser));
});

/* =====================  ТОВАРЫ: СПИСОК С ФИЛЬТРАМИ  =====================
 * Фильтрация, сортировка и пагинация выполняются ЗДЕСЬ, на сервере —
 * клиент получает только одну страницу (например, 9 из 24 товаров).
 * Параметры приходят в query-строке:
 *   ?page=2&limit=9&search=ноут&category=Книги&priceMin=500&priceMax=20000
 *           &sortBy=price&sortOrder=asc
 */
app.get('/api/products', (req, res) => {
  // Приводим к числам с защитой от мусора: parseInt('abc') || 1 → 1.
  // limit ограничиваем сверху (50), чтобы нельзя было выкачать всю базу одним запросом
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
  const search = (req.query.search || '').toString().trim().toLowerCase();
  const category = (req.query.category || '').toString();
  const priceMin = req.query.priceMin !== undefined && req.query.priceMin !== '' ? Number(req.query.priceMin) : null;
  const priceMax = req.query.priceMax !== undefined && req.query.priceMax !== '' ? Number(req.query.priceMax) : null;
  // Сортировка только по белому списку полей — нельзя отсортировать по несуществующему
  const sortBy = ['name', 'price', 'createdAt'].includes(req.query.sortBy) ? req.query.sortBy : 'createdAt';
  // asc = по возрастанию (+1), всё остальное — по убыванию (-1)
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

  // slice() — копия массива: не мутируем исходные данные при сортировке
  let items = products.slice();
  // Поиск по названию И описанию, без учёта регистра
  if (search) {
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search)
    );
  }
  // Каждый фильтр — отдельный if: параметры необязательны и комбинируются
  if (category) {
    items = items.filter((p) => p.category === category);
  }
  if (priceMin !== null && !Number.isNaN(priceMin)) {
    items = items.filter((p) => p.price >= priceMin);
  }
  if (priceMax !== null && !Number.isNaN(priceMax)) {
    items = items.filter((p) => p.price <= priceMax);
  }
  // localeCompare с 'ru' — корректная русская сортировка по алфавиту
  items.sort((a, b) => {
    if (sortBy === 'price') return (a.price - b.price) * sortOrder;
    if (sortBy === 'name') return a.name.localeCompare(b.name, 'ru') * sortOrder;
    return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * sortOrder;
  });

  // ПАГИНАЦИЯ: total — сколько нашлось всего, totalPages — сколько страниц,
  // safePage — защита, если запрошена страница за пределами диапазона.
  // Срез items.slice(start, start+limit) — и есть текущая страница.
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;

  res.json({
    items: items.slice(start, start + limit),
    page: safePage,
    limit,
    total,
    totalPages,
    // Список категорий для выпадающего списка фильтра на клиенте
    categories: [...new Set(products.map((p) => p.category))],
  });
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Товар не найден' });
  }
  res.json(product);
});

// Единая валидация товара для POST и PUT (проверяем «итоговое» состояние)
const validateProductBody = (body) => {
  const { name, description, price, category, stock } = body || {};
  if (!isNonEmptyString(name)) return 'Название обязательно';
  if (!isNonEmptyString(category)) return 'Категория обязательна';
  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice < 0) return 'Некорректная цена';
  const numericStock = Number(stock);
  if (!Number.isInteger(numericStock) || numericStock < 0) return 'Некорректный остаток на складе';
  return null;
};

// Создание товара: authenticate -> requireAdmin -> валидация -> запись.
// Цепочка middleware читается слева направо; без admin-роли до тела не дойдёт.
app.post('/api/products', authenticate, requireAdmin, (req, res) => {
  const error = validateProductBody(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }
  const product = {
    id: createId(),
    name: req.body.name.trim(),
    description: typeof req.body.description === 'string' ? req.body.description : '',
    price: Number(req.body.price),
    category: req.body.category.trim(),
    stock: Number(req.body.stock),
    createdAt: new Date().toISOString(),
  };
  products.unshift(product);
  res.status(201).json(product);
});

app.put('/api/products/:id', authenticate, requireAdmin, (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Товар не найден' });
  }
  const error = validateProductBody({ ...product, ...req.body });
  if (error) {
    return res.status(400).json({ message: error });
  }
  if (isNonEmptyString(req.body.name)) product.name = req.body.name.trim();
  if (typeof req.body.description === 'string') product.description = req.body.description;
  if (req.body.price !== undefined) product.price = Number(req.body.price);
  if (isNonEmptyString(req.body.category)) product.category = req.body.category.trim();
  if (req.body.stock !== undefined) product.stock = Number(req.body.stock);
  res.json(product);
});

app.delete('/api/products/:id', authenticate, requireAdmin, (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Товар не найден' });
  }
  products.splice(index, 1);
  res.status(204).end();
});

/* =====================  ЗАКАЗЫ  =====================
 * Аналог «брони» из задания: заказ создаётся мгновенно (без корзины
 * и подтверждений), товар списывается со склада сразу при оформлении.
 * У двух пользователей не может быть одного и того же заказа —
 * у каждой записи свой id и userId владельца. */

// Список заказов: клиент видит СВОИ, админ — ВСЕ (режим модерации)
app.get('/api/orders', authenticate, (req, res) => {
  const list =
    req.user.role === 'admin'
      ? orders
      : orders.filter((o) => o.userId === req.user.id);
  res.json(
    list
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  );
});

// Оформление заказа. Алгоритм в два прохода по позициям:
//  1) валидация ВСЕХ позиций (товар существует, количество целое,
//     остатка хватает) — если хоть одна не прошла, заказ не создаётся;
//  2) только после этого списываем остатки и создаём запись.
// Двухпроходность гарантирует «всё или ничего»: склад не «поплывёт».
app.post('/api/orders', authenticate, (req, res) => {
  const rawItems = Array.isArray(req.body && req.body.items) ? req.body.items : [];
  if (rawItems.length === 0) {
    return res.status(400).json({ message: 'Заказ не может быть пустым' });
  }
  const items = [];
  for (const raw of rawItems) {
    const product = products.find((p) => p.id === raw.productId);
    if (!product) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    const quantity = Number(raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Некорректное количество товара' });
    }
    if (product.stock < quantity) {
      return res.status(400).json({
        message: `Недостаточно товара «${product.name}» на складе (осталось ${product.stock})`,
      });
    }
    items.push({ productId: product.id, name: product.name, unitPrice: product.price, quantity });
  }
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    product.stock -= item.quantity;
  }
  const order = {
    id: createId(),
    userId: req.user.id,
    status: 'Created',
    items,
    totalAmount: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    shippingAddress: (req.body && req.body.shippingAddress) || null,
    createdAt: new Date().toISOString(),
    updatedAt: null,
  };
  orders.push(order);
  res.status(201).json(order);
});

// Отмена заказа: владельцем должен быть сам клиент (или админ),
// отменять можно только активные ('Created'). Остатки возвращаются
// на склад — тот же товар снова доступен другим покупателям.
app.put('/api/orders/:id/cancel', authenticate, (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'Заказ не найден' });
  }
  if (order.userId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Нет доступа к этому заказу' });
  }
  if (order.status !== 'Created') {
    return res.status(400).json({ message: 'Заказ уже отменён' });
  }
  order.status = 'Cancelled';
  order.updatedAt = new Date().toISOString();
  for (const item of order.items) {
    const product = products.find((p) => p.id === item.productId);
    if (product) {
      product.stock += item.quantity;
    }
  }
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Mock API server running at http://localhost:${PORT}`);
});
