# Весовой сапёр / Weighted Minesweeper

Модифицированный «Сапёр», в котором каждая мина имеет собственный вес. Число в открытой клетке равно сумме весов мин в её настраиваемом поле зрения. Поддерживаются отрицательные числа, десятичные значения и обыкновенные дроби (`1/3`, `4/3`, `-2/5`).

[English description](#english)

## Возможности

- Поля размером от 3×3 до 35×30.
- Несколько типов мин с разными весами и количеством.
- Несколько цветных типов флагов с настраиваемой совместимостью с минами.
- Редактор поля зрения клетки в маске 7×7; по умолчанию используются восемь соседей.
- Генерация полей, которые встроенный решатель считает решаемыми без угадывания.
- Отдельная настройка знания решателем точного количества мин каждого веса.
- Сохранение и загрузка настроек и игровых миров в JSON.
- Встроенное обучение и режим просмотра всех мин.
- Быстрый старт на поле 7×7 с пятью минами `+1` и двумя `−1`, повтор партии с теми же настройками в один клик.
- Два заряда и маска-крест в быстрой игре. В своей игре маска и количество зарядов сканера настраиваются.
- Три уровня испытания со сканером, по три раскладки 5×5 на каждый. Повтор восстанавливает текущую раскладку, а «Другая раскладка» переключает вариант того же уровня.
- Русский и английский интерфейс с переключателем в верхней части игры.
- Одиночная и совместная игра через комнаты с паролями.
- Общие именные метки игроков, исчезающие через 10 секунд.

Для победы необходимо открыть все клетки без мин и поставить на каждую мину любой совместимый с ней флаг.

## Запуск

Нужен [Node.js](https://nodejs.org/) 18 или новее. Сторонние npm-библиотеки не используются.

```powershell
npm.cmd start
```

Команда `npm.cmd` работает и в PowerShell с запрещённым выполнением сценариев. Также сервер можно запустить напрямую:

```powershell
node server.js
```

После запуска откройте <http://127.0.0.1:3000>.

Стандартные параметры новой партии находятся в `defaul_setting.json`. Они загружаются при каждом открытии игры и используют тот же формат, что и экспортируемые настройки.

## HTML5-сборка для itch.io

```powershell
node build-itch.js
Compress-Archive -LiteralPath (Get-ChildItem dist/itch -File).FullName -DestinationPath dist/Weighted-Minesweeper-itch.zip -Force
```

Сборка содержит одиночный режим и открывается на английском при первом визите. Для локальной проверки раздайте `dist/itch` статическим HTTP-сервером. В ZIP `index.html` должен лежать в корне архива. Сетевые комнаты доступны при обычном запуске через `server.js`.

## Управление

- Левая кнопка мыши — открыть клетку.
- Правая кнопка — поставить выбранный флаг или снять уже установленный.
- Средняя кнопка в сетевой игре — поставить общую именную метку на 10 секунд.
- Кнопка «Показать мины» — включить или выключить отладочный просмотр в одиночной игре.
- «Сканировать», затем открытая клетка — показать сумму весов по маске сканера рядом с обычной подсказкой. Каждый замер расходует один заряд. Тот же замер при повторном нажатии не расходует заряд, а «Играть снова» пополняет заряды.
- «Посмотреть маску» показывает область замера во время партии. Просмотр доступен после расходования зарядов.

Маска сканера и количество зарядов задаются до начала своей игры. По умолчанию доступны два заряда. Ноль зарядов или пустая маска отключают сканер. Встроенный решатель проверяет поле по обычным подсказкам. Сохранение мира включает сделанные замеры и оставшиеся заряды.

## Сетевая игра

Все участники должны открыть один и тот же адрес сервера. Хозяин создаёт комнату и сообщает остальным пятизначный код и пароль, если он установлен. Участники видят полные настройки, включая графическую маску поля зрения, но изменять их может только хозяин.

После запуска комнаты поле остаётся закрытым. Первый клик любого участника выбирает безопасную клетку, после чего хозяин генерирует и передаёт общее поле серверу.

### Через Tailscale

Оставьте сервер доступным только локально и опубликуйте его внутри tailnet:

```powershell
tailscale serve 3000
```

Отправьте другим игрокам HTTPS-адрес, показанный Tailscale.

### Через локальную сеть или публичный IP

Запустите сервер на всех сетевых интерфейсах:

```powershell
$env:HOST="0.0.0.0"
npm.cmd start
```

Для подключения из интернета потребуется разрешить TCP-порт 3000 в брандмауэре и настроить перенаправление порта на роутере. Публикация сервера напрямую в интернет не добавляет HTTPS и защиты от перебора, поэтому Tailscale обычно безопаснее.

## Структура проекта

- `index.html` — разметка экранов игры.
- `styles.css` — оформление и адаптивный интерфейс.
- `app.js` — игровая логика, решатель, сохранения, обучение и сетевой клиент.
- `i18n.js` — русская и английская локализация.
- `server.js` — HTTP/SSE-сервер комнат без сторонних зависимостей.
- `defaul_setting.json` — настройки новой игры по умолчанию.

---

## English

Weighted Minesweeper is a variant where every mine has its own weight. A revealed cell shows the sum of all mine weights in its configurable field of view. Negative values, decimals, and common fractions such as `1/3` are supported.

The game includes custom mine and flag types, a 7×7 field-of-view editor, no-guess generation with a built-in solver, JSON saves, a tutorial, debug mine visibility, and password-protected multiplayer rooms. Players in a room share one board and can place named ten-second markers with the middle mouse button.

In single player, select **Scan**, then an open cell, to see an extra sum. **View Mask** shows the scan pattern during the game. Quick Play starts on a 7×7 board with five `+1` mines, two `−1` mines, and two charges with a cross-shaped mask. In Custom Game, set the charge limit and mask before starting. Zero charges or an empty mask disables the scanner. The solver uses the regular clues.

**Scanner Challenge** includes three levels with three layouts each. **First Scan** highlights a useful clue, **Find the Scan** leaves the choice to the player, and **Two Scans** requires both charges. **Retry** restores the current layout and charges. **New Variant** cycles through the layouts for that level.

Run `node verify-scanner-challenges.js` to check the layouts in `scanner-challenges.js`, including how many mine arrangements fit the starting clues and how many scans are needed to distinguish them.

Install Node.js 18 or newer, then run:

```powershell
npm.cmd start
```

Open <http://127.0.0.1:3000>. Use the RU/EN switch at the top of the game to change the interface language. See the Russian sections above for Tailscale and public-network setup details.

Run `node build-itch.js` to generate the static single-player edition in `dist/itch`. Zip the files inside that directory with `index.html` at the archive root to prepare an itch.io upload.
