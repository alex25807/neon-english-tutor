# Облачное сохранение через Яндекс: пошагово для новичка

Игра по-прежнему хранит прогресс в **этом браузере** (`localStorage`). Яндекс — запасная копия на аккаунт. Пока URL функции не прописан, облако **выключено**, ребёнок играет как раньше.

ClientID уже есть (публичный, секрета нет):

`2a9bc431c1fd4912a8d060646b5b6f8c`

Redirect URI в кабинете Яндекс ID:

`https://alex25807.github.io/neon-english-tutor/`

Права: только **логин и имя** (`login:info`). Вход — implicit flow: токен остаётся в браузере, client secret не нужен.

Ниже — что создать в [консоли Yandex Cloud](https://console.yandex.cloud/). Платить почти ничего: serverless YDB и Cloud Functions в пробном периоде/минимальном тарифе. Нужен платёжный аккаунт (хотя бы пробный).

---

## 0. Папка и каталог

1. Откройте [console.yandex.cloud](https://console.yandex.cloud/) и войдите тем же Яндекс ID.
2. Если облака нет — создайте. Выберите каталог (folder), например `default`. Все ресурсы ниже — **в одном каталоге**.

---

## 1. Serverless YDB и таблица

1. Вверху консоли выберите каталог.
2. Слева: **YDB** (Managed Service for YDB) → **Создать базу данных**.
3. Имя: `neon-english`.
4. Тип: **Serverless**.
5. Остальное не трогайте → **Создать**.
6. Подождите статус **Running** (минута-две).
7. Откройте базу. На вкладке **Обзор** скопируйте:
   - **Эндпоинт** — кусок *до* `/?database=`, вида `grpcs://ydb.serverless.yandexcloud.net:2135`
   - **База данных** — кусок *после* `/?database=`, вида `/ru-central1/b1g…/etn…`
8. Вкладка **Навигация** / **SQL** / **Query editor** → вставьте и выполните (файл `cloud/yandex-function/saves.sql`):

```sql
CREATE TABLE saves (
    user_id Utf8 NOT NULL,
    save_rev Uint64,
    state_json Utf8,
    updated_at Timestamp,
    PRIMARY KEY (user_id)
);
```

Одна строка на пользователя Яндекса. Это и есть «один документ сохранения».

---

## 2. Сервисный аккаунт и роли

Ключи в код **не кладём**. Функция ходит в YDB от имени сервисного аккаунта через метаданные.

1. Слева: **Сервисные аккаунты** (IAM) → **Создать сервисный аккаунт**.
2. Имя: `neon-english-save`.
3. **Добавить роль** (на каталог):
   - `ydb.editor` — читать и писать таблицу;
   - `functions.functionInvoker` — если будете вызывать функцию через API Gateway (шаг 5б).
4. **Создать**. Скопируйте **идентификатор** аккаунта (строка `aje…`).

Дополнительно в карточке самой YDB (права / ACL) можно явно добавить этот аккаунт как `ydb.editor`, если консоль это предлагает. На каталогной роли обычно хватает.

Авторизованный ключ (JSON с private key) **не создавайте** для этой схемы.

---

## 3. Облачная функция

1. Слева: **Cloud Functions** → **Создать функцию**.
2. Имя: `neon-english-save`.
3. **Создать**.
4. **Создать версию**:
   - Среда: **nodejs18** / **nodejs20** / **nodejs22** (любая ≥ 18).
   - Точка входа: `index.handler`
   - Таймаут: `5–8 с`, память: `128 МБ` достаточно.
   - **Сервисный аккаунт**: `neon-english-save`.
   - Переменные окружения (именно эти имена):
     - `YDB_ENDPOINT` = эндпоинт из шага 1 (`grpcs://ydb.serverless.yandexcloud.net:2135`)
     - `YDB_DATABASE` = путь базы (`/ru-central1/…`)
   - Исходный код: загрузите zip **из папки** `cloud/yandex-function/` со файлами:
     - `index.js`
     - `handler.js`
     - `ydbStore.js`
     - `package.json`
     - `saves.sql` не обязателен в zip
   - `node_modules` в zip **не кладите**: платформа сама поставит `ydb-sdk` из `package.json`.
5. Сохраните версию, дождитесь **Active**.
6. На странице функции включите **публичный вызов** («Сделать функцию публичной» / вызов без авторизации Яндекс Cloud). Это не открывает сейвы всем: функция всё равно проверяет OAuth-токен через `https://login.yandex.ru/info`. Без токена — 401.

Ссылка вызова выглядит так:

`https://functions.yandexcloud.net/<FUNCTION_ID>`

Её можно уже вставлять в конфиг (шаг 6). Заголовок `Authorization` платформа с прямого URL **вырезает**, поэтому клиент шлёт токен ещё и как `X-Yandex-OAuth`. Через API Gateway (шаг 5б) `Authorization` обычно доходит.

Проверка из терминала (подставьте свой URL и токен, полученный на [oauth.yandex.ru](https://oauth.yandex.ru/) для этого ClientID):

```bash
curl -i \
  -H "Origin: https://alex25807.github.io" \
  -H "X-Yandex-OAuth: <OAuth-токен>" \
  "https://functions.yandexcloud.net/<FUNCTION_ID>"
```

Ожидание: `404` и `{"error":"empty"}` — база жива, сейва ещё нет. `401` — токен не принят. `502` + `"ydb"` — эндпоинт/роли/таблица.

---

## 4. CORS

Функция сама отвечает CORS **только** для `https://alex25807.github.io`. Другой сайт токен с GitHub Pages не прочитает.

Локальный `npm run dev` к живой функции не ходит (origin `http://localhost:3000`). Это нормально: тесты мокают сеть.

---

## 5. API Gateway (необязательно, удобнее)

Если хотите короткий свой URL:

1. **API Gateway** → **Создать шлюз**.
2. Спецификация: скопируйте `cloud/yandex-function/openapi.yaml`, замените:
   - `<FUNCTION_ID>` — id функции;
   - `<SA_ID_FOR_INVOKE>` — id `neon-english-save`.
3. Создайте. Скопируйте URL шлюза, например `https://d5d….apigw.yandexcloud.net`.
4. Этот URL — и есть `VITE_YANDEX_FUNCTION_URL` (без лишнего пути, у нас путь `/`).

---

## 6. Куда вставить URL

Клиент читает Vite-переменные (см. `.env.example`):

| Переменная | Что |
| --- | --- |
| `VITE_YANDEX_FUNCTION_URL` | HTTPS функции **или** API Gateway. Пусто = облако выключено. |
| `VITE_YANDEX_CLIENT_ID` | По умолчанию уже `2a9bc431c1fd4912a8d060646b5b6f8c` |
| `VITE_YANDEX_REDIRECT_URI` | По умолчанию GitHub Pages |

### Локально

Скопируйте `.env.example` в `.env.local` и пропишите URL. Файл в git не попадёт.

### Сайт на GitHub Pages

Сборка в GitHub Actions подхватывает переменные репозитория (уже прописано в `.github/workflows/deploy.yml`):

1. GitHub → репозиторий → **Settings** → **Secrets and variables** → **Actions** → вкладка **Variables**.
2. **New repository variable**: имя `VITE_YANDEX_FUNCTION_URL`, значение — URL из шага 3 или 5.
3. Пуш в `main` (или **Actions** → Deploy → Run workflow). Без переменной сборка как сейчас: только `localStorage`.

В настройках игры (шестерёнка): **Выключено** / **Яндекс**. Пока в GitHub не задана переменная `VITE_YANDEX_FUNCTION_URL`, пункт Яндекс серый.

После смены кода функции (имя пользователя в ответе) залейте **новую версию** zip из `cloud/yandex-function/` — иначе вход работает, а имя может не показаться.

---

## Что делает функция

1. Берёт OAuth-токен (`X-Yandex-OAuth` или `Authorization: OAuth …`).
2. Спрашивает Яндекс: `GET https://login.yandex.ru/info?format=json`.
3. По `id` пользователя читает/пишет одну строку в `saves`.
4. Правило `saveRev`: большее побеждает. Меньшее без `force` → HTTP 409. Импорт/сброс шлют `force: true`.
5. В JSON-ответе есть `user` (`id`, `login`, `name`) — игра показывает, кто вошёл.

---

## Если что-то не так

| Симптом | Что проверить |
| --- | --- |
| Сайт как раньше, облака нет | Пустой `VITE_YANDEX_FUNCTION_URL` — так и задумано |
| CORS error в браузере | Origin должен быть ровно `https://alex25807.github.io` |
| 401 | Токен, права `login:info`, Redirect URI совпадает |
| 502 `"ydb"` | `YDB_ENDPOINT` / `YDB_DATABASE`, роль `ydb.editor`, таблица `saves`, сервисный аккаунт привязан к **версии** функции |
| 403 на прямом URL функции | Функция не публичная |
| `Authorization` пустой в логах функции | Норма для `functions.yandexcloud.net`; смотрите `X-Yandex-OAuth` |
