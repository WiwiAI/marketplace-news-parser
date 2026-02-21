# Marketplace News Parser

![CI](https://github.com/WiwiAI/marketplace-news-parser/actions/workflows/ci.yml/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

Автономный Node.js-проект для сбора новостей о маркетплейсах из RSS/HTML, фильтрации по ключевым словам и отправки в Telegram.

> Подходит как проект для портфолио: самостоятельный сервис, готовый к деплою на VPS/VDS через systemd или Docker.

## ✨ Возможности

- Сбор новостей из нескольких источников:
  - RSS-ленты
  - HTML-страницы (эвристический парсинг)
- Извлечение данных:
  - заголовок
  - описание/текст
  - ссылка
  - дата публикации
  - медиа (если найдено)
- Фильтрация по ключевым словам
- Защита от дублей (локальный state-файл)
- Отправка новых новостей в Telegram-бот
- Работа по расписанию (`node-cron`)

---

## 🧱 Стек

- Node.js 20+
- `rss-parser` — RSS
- `cheerio` + `axios` — HTML-парсинг
- `node-cron` — планировщик
- Telegram Bot API — доставка уведомлений

---

## 📁 Структура проекта

```text
marketplace-news-parser/
├── src/
│   ├── index.js             # Точка входа, cron и pipeline
│   ├── config.js            # ENV-конфиг и валидация
│   ├── state.js             # Хранение sent-hashes
│   ├── telegram.js          # Отправка в Telegram
│   ├── utils.js             # Хелперы
│   └── sources/
│       ├── rss.js           # RSS-источники
│       └── html.js          # HTML-источники
├── data/                    # Локальные runtime-данные
├── deploy/
│   ├── marketplace-news-parser.service
│   └── install-systemd.sh
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## ⚙️ Быстрый старт (локально)

```bash
git clone <your-repo-url>
cd marketplace-news-parser
npm install
cp .env.example .env
```

Заполни `.env`:

- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `KEYWORDS`
- `RSS_SOURCES` и/или `HTML_SOURCES`

Запуск:

```bash
npm start
```

---

## 🔐 Пример `.env`

```env
CRON_SCHEDULE=*/30 * * * *
TZ=Europe/Moscow

KEYWORDS=wildberries,ozon,яндекс маркет,marketplace,маркетплейс,seller,e-commerce

TELEGRAM_BOT_TOKEN=123456:ABCDEF
TELEGRAM_CHAT_ID=-1001234567890

RSS_SOURCES=https://www.cnews.ru/inc/rss/news.xml,https://vc.ru/rss/all
HTML_SOURCES=https://www.oborot.ru/news/

MAX_ITEMS_PER_RUN=20
```

---

## 🚀 Деплой на VDS (systemd)

### 1) Подготовить сервер

```bash
sudo apt update
sudo apt install -y git curl
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

### 2) Клонировать проект

```bash
sudo mkdir -p /opt
cd /opt
sudo git clone <your-repo-url> marketplace-news-parser
sudo chown -R $USER:$USER /opt/marketplace-news-parser
cd /opt/marketplace-news-parser
```

### 3) Настроить ENV

```bash
cp .env.example .env
nano .env
```

### 4) Установить и запустить сервис

```bash
bash deploy/install-systemd.sh
```

Проверка:

```bash
systemctl status marketplace-news-parser --no-pager
journalctl -u marketplace-news-parser -f
```

---

## 🐳 Деплой через Docker

```bash
docker compose up -d --build
```

Логи:

```bash
docker logs -f marketplace-news-parser
```

---

## 🧠 Как работает pipeline

1. По расписанию вызывается `runOnce()`
2. Источники читаются параллельно (RSS + HTML)
3. Публикации приводятся к единому формату
4. Применяется фильтрация по ключевым словам
5. Удаляются дубликаты по hash(`link + title`)
6. Новые новости отправляются в Telegram
7. Hash отправленных сохраняется в `data/state.json`

---

## 📌 Ограничения и улучшения

Текущая версия:
- HTML-парсинг универсальный (эвристики)
- state хранится в JSON

Для production-уровня можно добавить:
- отдельные парсеры под каждый сайт
- PostgreSQL/Redis вместо JSON state
- retry/backoff и лимитирование запросов
- метрики и healthcheck endpoint
- unit/integration тесты

---

## 🧾 Лицензия

Проект распространяется по лицензии **MIT**. См. файл [LICENSE](./LICENSE).
