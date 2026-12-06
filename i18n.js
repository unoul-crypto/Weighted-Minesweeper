"use strict";

(() => {
  const STORAGE_KEY = "weighted-minesweeper-language-v1";
  const entries = [
    ["Весовой сапёр", "Weighted Minesweeper"],
    ["Необычная логика · знакомые правила", "Unusual logic · familiar rules"],
    ["Весовой", "Weighted"], ["сапёр", "Minesweeper"],
    ["Цифра в клетке — сумма весов всех мин в её поле зрения. Дроби, отрицательные значения и своя геометрия меняют привычную игру.", "A cell shows the total weight of every mine in its field of view. Fractions, negative values, and custom geometry transform the familiar game."],
    ["Язык интерфейса", "Interface language"],
    ["Начало игры", "Start"], ["Выберите режим", "Choose a mode"],
    ["Быстрая игра", "Quick Play"], ["Поле 7 × 7 с минами +1 и −1", "A 7 × 7 board with +1 and −1 mines"],
    ["Испытание со сканером", "Scanner Challenge"], ["Три уровня и несколько раскладок", "Three levels with multiple layouts"],
    ["Первый замер", "First Scan"], ["Найди цель", "Find the Scan"], ["Два замера", "Two Scans"],
    ["Начните с подсвеченной клетки, чтобы разобраться, как работает сканер.", "Follow the highlighted clue to learn how the scan works."],
    ["Определите, на какую открытую клетку стоит потратить заряд.", "Find which of the open clues is worth scanning."],
    ["Используйте оба заряда, чтобы различить четыре возможные раскладки.", "Use both charges to narrow down four possible layouts."],
    ["Просканируйте подсвеченный ноль. Рядом могут быть мины, веса которых взаимно погашаются.", "Scan the highlighted zero. Its neighbors can contain mines whose weights cancel out."],
    ["Обычные подсказки подходят для двух раскладок. Сравните суммы по кресту, прежде чем выбрать клетку для замера.", "Two layouts fit the regular clues. Compare their cross sums before choosing a cell to scan."],
    ["Обычные подсказки подходят для четырёх раскладок. После первого замера найдите клетку, которая поможет различить оставшиеся варианты.", "Four layouts fit the regular clues. After your first reading, look for a scan that separates the remaining possibilities."],
    ["Первая цель для замера", "Suggested first scan"], ["Другая раскладка", "New Variant"],
    ["Уровни", "Levels"], ["Следующий уровень", "Next Level"],
    ["Повторить попытку", "Retry"], ["Вы задели мину. Попробуйте ещё раз.", "You hit a mine. Try again."],
    ["Заряды закончились. Можно продолжить или начать испытание заново.", "You're out of charges. You can keep playing or retry the challenge."],
    ["Маска сканера", "Scanner Mask"], ["Редактор маски сканера 7 на 7", "7 by 7 scanner mask editor"],
    ["Выберите клетки, веса мин в которых суммирует сканер. Ноль зарядов или пустая маска отключают сканер.", "Choose which cells contribute to the scan. Set charges to zero or clear the mask to disable the scanner."],
    ["Заряды сканера", "Scanner Charges"],
    ["Укажите целое неотрицательное число зарядов сканера.", "Enter a whole number of scanner charges, zero or higher."],
    ["Маска-крест", "Cross Mask"], ["Очистить маску", "Clear Mask"],
    ["Сканировать", "Scan"], ["Осталось зарядов", "Charges left"],
    ["Посмотреть маску", "View Mask"], ["Точка отмечает клетку замера. Синие клетки входят в сумму.", "The dot marks the scanned cell. Blue cells contribute to the sum."],
    ["Выберите открытую клетку без замера или нажмите кнопку сканера ещё раз для отмены.", "Choose an unscanned open cell, or select Scan again to cancel."],
    ["Сканер суммирует веса четырёх соседей по кресту.", "The scanner adds the weights of the four edge-sharing neighbors."],
    ["Сканер суммирует веса по выбранной маске.", "The scanner adds mine weights using the selected mask."],
    ["В файле повреждена маска сканера.", "The scanner mask in this file is invalid."],
    ["В файле повреждены замеры сканера.", "The scan data in this file is invalid."],
    ["Своя игра", "Custom Game"], ["Настройте поле, веса мин и флаги", "Customize the board, mine weights, and flags"],
    ["В меню", "Main Menu"], ["Изменить настройки", "Change Settings"], ["Играть снова", "Play Again"],
    ["Две соседние мины могут дать 0. Отметьте каждую мину флагом её веса.", "Two neighboring mines can add up to 0. Mark each mine with the matching flag."],
    ["Сетевая игра", "Multiplayer"], ["Создать комнату или войти по коду", "Create a room or join by code"],
    ["Совместная партия", "Shared game"], ["Назад", "Back"],
    ["Все игроки открывают адрес запущенного", "Every player opens the address of the running"],
    [", затем один создаёт комнату, а остальные входят по её коду.", ", then one creates a room and the others join using its code."],
    ["Создать комнату", "Create room"], ["Присоединиться", "Join a room"], ["Ваше имя", "Your name"],
    ["Пароль комнаты · необязательно", "Room password · optional"], ["Без пароля", "No password"],
    ["Код комнаты", "Room code"], ["Пароль комнаты", "Room password"], ["Если установлен", "If set"],
    ["Войти в комнату", "Join room"], ["Комната", "Room"], ["Ожидание хозяина", "Waiting for host"],
    ["Хозяин комнаты настраивает поле.", "The host is configuring the board."], ["Настройки комнаты", "Room settings"],
    ["Ожидаем настройки хозяина…", "Waiting for the host's settings…"], ["Выйти из комнаты", "Leave room"],
    ["Шаг 01", "Step 01"], ["Настройте поле", "Configure the board"], ["Первый ход всегда безопасен", "The first move is always safe"],
    ["Первый ход любого участника будет безопасным.", "The first move made by any player will be safe."],
    ["Настройки хозяина показаны полностью. Изменять их может только хозяин комнаты.", "The host's complete settings are shown. Only the room host can change them."],
    ["Инструменты поля", "Board tools"], ["Обучение", "Tutorial"], ["Сохранить настройки", "Save settings"],
    ["Загрузить настройки", "Load settings"], ["Загрузить поле", "Load world"],
    ["Ширина", "Width"], ["Высота", "Height"], ["Поле без угадывания", "No-guess board"],
    ["Генератор постарается создать поле, решаемое только логикой", "The generator will try to create a board solvable by logic alone"],
    ["Количество попыток", "Generation attempts"], ["Чем больше число, тем выше шанс найти поле и дольше генерация", "More attempts improve the chance of finding a board but take longer"],
    ["Знать количество мин", "Know mine counts"], ["Разрешить решателю использовать количество мин каждого веса", "Allow the solver to use the number of mines of each weight"],
    ["Геометрия обзора", "Vision geometry"], ["Поле зрения клетки", "Cell field of view"],
    ["Выберите клетки, чьи мины учитываются центральной клеткой. Центр нельзя выбрать.", "Select the positions whose mines are counted by the center cell. The center cannot be selected."],
    ["Стандартные 8 соседей", "Standard 8 neighbors"], ["Редактор поля зрения 7 на 7", "7 by 7 field-of-view editor"],
    ["Для стандартной маски используется прежний быстрый режим решателя.", "The standard mask uses the original fast solver mode."],
    ["Решатель поддерживает эту маску поля зрения. Для сложной геометрии проверка может занять больше времени.", "The solver supports this field-of-view mask. Complex geometry may take longer to verify."],
    ["Шаг 02", "Step 02"], ["Задайте мины", "Define mines"], ["Добавить вес", "Add weight"], ["Типы мин", "Mine types"],
    ["Вес мины", "Mine weight"], ["Количество", "Count"], ["Количество мин", "Mine count"], ["Удалить тип мин", "Remove mine type"],
    ["Шаг 03", "Step 03"], ["Создайте флаги", "Create flags"], ["Один флаг может отмечать несколько типов мин", "One flag can mark several mine types"],
    ["Добавить флаг", "Add flag"], ["Типы флагов", "Flag types"], ["Цвет флага", "Flag color"],
    ["Название флага", "Flag name"], ["Универсальный", "Universal"], ["Новый флаг", "New flag"],
    ["Удалить тип флага", "Remove flag type"], ["Подходит для мин", "Compatible mines"], ["Всего мин", "Total mines"],
    ["Создать поле", "Create board"], ["Создать поле →", "Create board →"], ["Запустить комнату →", "Start room →"],
    ["Ожидание хозяина", "Waiting for host"], ["Поле", "Board"], ["Игра началась", "Game started"],
    ["Статистика игры", "Game statistics"], ["Мины", "Mines"], ["Флаги", "Flags"], ["Время", "Time"],
    ["Сохранить мир", "Save world"], ["Показать мины", "Show mines"], ["Скрыть мины", "Hide mines"],
    ["Мины скрыты", "Mines hidden"], ["Новая игра", "New game"], ["Игровое поле", "Game board"],
    ["Памятка", "Reference"], ["Выберите флаг", "Choose a flag"], ["Выбранный флаг ставится правой кнопкой мыши", "Place the selected flag with the right mouse button"],
    ["Выбор типа флага", "Flag type selection"], ["ЛКМ — открыть клетку", "LMB — open a cell"],
    ["ПКМ — поставить флаг", "RMB — place a flag"], ["СКМ — общая метка на 10 секунд", "MMB — shared marker for 10 seconds"],
    ["Число — сумма весов в поле зрения", "Number — total weight in the field of view"],
    ["Добро пожаловать", "Welcome"], ["Не сейчас", "Not now"], ["Закрыть", "Close"], ["Начать", "Start"], ["Далее", "Next"], ["Завершить", "Finish"],
    ["Знакомство", "Introduction"], ["Хотите пройти обучение?", "Would you like to take the tutorial?"],
    ["Короткий тур покажет настройки, затем откроет небольшое подготовленное поле и разберёт суммы положительных, отрицательных и дробных весов.", "This short tour covers the settings, opens a prepared board, and explains sums involving positive, negative, and fractional weights."],
    ["Размер игрового поля", "Board size"], ["Сначала задайте ширину и высоту. Первый открытый квадрат всегда будет безопасным, а мины расставятся только после этого хода.", "Set the width and height first. The first opened cell is always safe, and mines are placed only after that move."],
    ["Генерация без угадывания", "No-guess generation"], ["Режим без угадывания проверяет поле встроенным решателем. Можно задать число попыток и разрешить решателю учитывать точное количество мин каждого веса.", "No-guess mode checks the board with the built-in solver. You can set the attempt count and allow the solver to use the exact number of mines of each weight."],
    ["Выделенные квадраты задают, какие позиции видит каждая клетка. Число складывает веса мин именно в этой маске; решатель работает и с нестандартной геометрией.", "Highlighted squares define which positions each cell can see. Its number sums mine weights in that mask, and the solver supports custom geometry."],
    ["Типы и веса мин", "Mine types and weights"], ["Для каждого типа задаются вес и количество. Вес может быть положительным, отрицательным, десятичным или обыкновенной дробью — например 1/3.", "Each type has a weight and count. A weight can be positive, negative, decimal, or a common fraction such as 1/3."],
    ["Несколько видов флагов", "Multiple flag types"], ["Флагу можно выбрать цвет, название и подходящие типы мин. Для победы нужно открыть все безопасные клетки и отметить каждую мину любым совместимым флагом.", "Each flag can have a color, name, and compatible mine types. To win, open every safe cell and mark every mine with any compatible flag."],
    ["Подготовленное учебное поле", "Prepared tutorial board"], ["На поле 5×5 находятся мины весом +1, −1 и +1/2. Пока идёт объяснение, их веса показаны прямо на закрытых клетках; в обычной игре они скрыты.", "The 5×5 board contains mines weighing +1, −1, and +1/2. Their weights are shown on closed cells during the explanation; they are hidden in a normal game."],
    ["Обычная положительная сумма", "A positive sum"], ["Клетка A1 показывает 1: в восьми соседних позициях есть одна видимая мина весом +1, расположенная на B2.", "Cell A1 shows 1: its eight neighboring positions contain one visible +1 mine at B2."],
    ["Ноль не всегда означает пустоту", "Zero does not always mean empty"], ["Клетка C1 видит две мины: +1 на B2 и −1 на D2. Их сумма равна 0. Поэтому здесь написан 0, хотя рядом действительно есть мины.", "Cell C1 sees two mines: +1 at B2 and −1 at D2. Their sum is 0, so the cell shows 0 even though mines are present."],
    ["Дробный результат", "A fractional result"], ["Клетка B5 видит мину −1 на B4 и мину +1/2 на C5. Получается −1 + 1/2 = −1/2; дробь автоматически сокращается.", "Cell B5 sees a −1 mine at B4 and a +1/2 mine at C5. The result is −1 + 1/2 = −1/2, and fractions are reduced automatically."],
    ["Выбор и установка флагов", "Choosing and placing flags"], ["Под полем перечислены все флаги и совместимые веса. Нажмите на нужный вид в памятке, затем поставьте его правой кнопкой мыши. Повторный правый клик снимает флаг.", "All flags and compatible weights are listed below the board. Select one in the reference, then place it with the right mouse button. Right-click again to remove it."],
    ["Теперь попробуйте сами", "Now try it yourself"], ["После завершения тура учебные мины скроются. Открывайте безопасные клетки левой кнопкой, выбирайте подходящие флаги и обезвредьте всё поле.", "After the tour, tutorial mines will be hidden. Open safe cells with the left button, choose compatible flags, and clear the board."],
    ["Учебный режим: веса мин временно показаны.", "Tutorial mode: mine weights are temporarily visible."],
    ["Обучение завершено. Попробуйте самостоятельно обезвредить подготовленное поле.", "Tutorial complete. Try to clear the prepared board on your own."],
    ["Положительная", "Positive"], ["Отрицательная", "Negative"], ["Универсальная", "Universal (all)"],
    ["Мир сохранён в JSON.", "World saved as JSON."], ["Сохранённый мир загружен.", "Saved world loaded."],
    ["Все безопасные клетки открыты, а мины отмечены подходящими флагами. Поле обезврежено!", "All safe cells are open and every mine has a compatible flag. Board cleared!"],
    ["Вы открыли мину. Поле потеряно.", "You opened a mine. Game over."],
    ["Поле ещё не создано. Любой участник может открыть первую клетку — она будет безопасной.", "The board has not been generated yet. Any player can open the first cell, and it will be safe."],
    ["Передаём подготовленное поле серверу…", "Sending the generated board to the server…"],
    ["Совместное поле создано.", "Shared board created."], ["Команда обезвредила всё поле!", "The team cleared the entire board!"],
    ["Ожидаем корректные настройки хозяина…", "Waiting for valid host settings…"],
    ["Без пароля", "No password"], ["Комната защищена паролем", "Password-protected room"], ["Доступ", "Access"],
    ["Генерация", "Generation"], ["Поле зрения", "Field of view"], ["обычная случайная", "standard random"],
    ["стандартные 8 соседей", "standard 8 neighbors"], ["пустая маска", "empty mask"],
    ["Подключение…", "Connecting…"], ["Сервер не ответил.", "The server did not respond."],
    ["Получены повреждённые данные комнаты.", "Received corrupted room data."],
    ["Связь с сервером прервана. Выполняется переподключение…", "Connection to the server was lost. Reconnecting…"],
    ["Для сетевой игры сначала запустите сервер командой node server.js и откройте его адрес в браузере.", "To play multiplayer, first run node server.js and open the server address in your browser."],
    ["Введите имя хозяина.", "Enter the host name."], ["Введите имя и пятизначный код комнаты.", "Enter your name and the five-character room code."],
    ["На поле должен быть хотя бы один тип мин.", "The board must have at least one mine type."],
    ["Должен остаться хотя бы один тип флага.", "At least one flag type must remain."],
    ["Файл не выбран.", "No file selected."], ["Не удалось прочитать JSON-файл.", "Could not read the JSON file."],
    ["Это не файл настроек поддерживаемой версии.", "This is not a supported settings file."], ["Это не файл мира поддерживаемой версии.", "This is not a supported world file."],
    ["В файле отсутствует корректный размер поля.", "The file does not contain a valid board size."], ["В файле отсутствуют типы мин.", "The file contains no mine types."],
    ["В файле отсутствуют типы флагов.", "The file contains no flag types."], ["В файле повреждено поле зрения клеток.", "The field-of-view data in the file is corrupted."],
    ["Размер сохранённого мира не совпадает с настройками.", "The saved world size does not match its settings."], ["В сохранённом мире повреждены данные мин.", "Mine data in the saved world is corrupted."],
    ["Укажите имя игрока.", "Enter a player name."], ["Пароль слишком длинный.", "The password is too long."], ["Не удалось создать код комнаты.", "Could not create a room code."],
    ["Некорректный размер поля.", "Invalid board size."], ["Нет типов мин.", "No mine types."], ["Некорректные типы мин.", "Invalid mine types."],
    ["Слишком много мин.", "Too many mines."], ["Нет типов флагов.", "No flag types."], ["Некорректные типы флагов.", "Invalid flag types."],
    ["Не задано поле зрения.", "Field of view is missing."], ["Некорректная маска поля зрения.", "Invalid field-of-view mask."], ["В маске поля зрения есть повторения.", "The field-of-view mask contains duplicates."],
    ["Некорректная клетка первого хода.", "Invalid first-move cell."], ["Некорректная раскладка мин.", "Invalid mine layout."],
    ["Выбранная клетка первого хода должна быть безопасной.", "The selected first-move cell must be safe."], ["Количество мин не совпадает с настройками.", "Mine counts do not match the settings."],
    ["Подключение к комнате потеряно.", "Room connection was lost."], ["Комната больше не существует.", "The room no longer exists."], ["Игрок не найден в комнате.", "Player not found in the room."],
    ["Только хозяин может запустить поле.", "Only the host can start the board."], ["Игра уже запущена.", "The game has already started."],
    ["Только хозяин может создать поле.", "Only the host can generate the board."], ["Сначала один из участников должен выбрать первую клетку.", "A player must choose the first cell before the board can be generated."],
    ["Клетка первого хода изменилась во время генерации.", "The first-move cell changed during generation."],
    ["Только хозяин может изменять настройки комнаты.", "Only the host can change room settings."], ["Настройки можно менять только до запуска поля.", "Settings can only be changed before the board starts."],
    ["Только хозяин может начать новую игру.", "Only the host can start a new game."], ["Неизвестный тип флага.", "Unknown flag type."],
    ["Неизвестное сетевое действие.", "Unknown multiplayer action."], ["Комната с таким кодом не найдена.", "No room was found with that code."],
    ["Неверный пароль комнаты.", "Incorrect room password."], ["В комнате уже максимальное число игроков.", "The room already has the maximum number of players."],
    ["Вес с нулевым знаменателем.", "A weight cannot have a zero denominator."], ["Пустая открытая клетка", "Empty revealed cell"],
    ["Центральная клетка", "Center cell"], ["Размер поля: от 3 × 3 до 35 × 30 клеток.", "Board size must be between 3 × 3 and 35 × 30 cells."],
    ["Количество попыток логической генерации: от 1 до 1000.", "The number of generation attempts must be between 1 and 1000."],
    ["Добавьте хотя бы одну мину.", "Add at least one mine."], ["Мин должно быть меньше, чем клеток на поле.", "There must be fewer mines than cells on the board."],
    ["Добавьте хотя бы один тип флага.", "Add at least one flag type."], ["Вы задели мину. Все мины и их веса теперь открыты.", "You hit a mine. All mines and their weights are now revealed."],
    ["Debug: мина весом", "Debug: mine weighing"], ["Обычная случайная", "Standard random"],
    ["Запустите игру через node server.js, чтобы браузер мог прочитать JSON.", "Run the game with node server.js so the browser can read the JSON file."],
    ["неподдерживаемый формат файла", "unsupported file format"]
  ];

  const ruToEn = new Map(entries);
  const enToRu = new Map(entries.map(([ru, en]) => [en, ru]));
  const attributes = ["aria-label", "aria-description", "title", "placeholder"];

  const dynamicRu = [
    [/^Раскладка (\d+) из (\d+)$/, "Variant $1 of $2"],
    [/^Смещения сканера \(строка, столбец\): (.+)$/, "Scanner offsets (row, column): $1"],
    [/^Замер сканера: (.+)$/, "Scanner reading: $1"],
    [/^из (\d+) клеток$/, "of $1 cells"],
    [/^Мина (\d+): (.+)$/, "Mine $1: $2"],
    [/^Смещение: строка (-?\d+), столбец (-?\d+)$/, "Offset: row $1, column $2"],
    [/^Строка (\d+), столбец (\d+): закрыто$/, "Row $1, column $2: closed"],
    [/^Мина весом (.+)$/, "Mine weighing $1"],
    [/^Сумма соседних мин: (.+)$/, "Visible mine weight sum: $1"],
    [/^Клетка с флагом «(.+)»$/, "Cell with “$1” flag"],
    [/^Debug: мина весом (.+)$/, "Debug: mine weighing $1"],
    [/^Мины: (.+)$/, "Mines: $1"],
    [/^(.+)\. Подходит для мин: (.+)$/, "$1. Compatible mines: $2"],
    [/^(.+) · вы$/, "$1 · you"],
    [/^Метка игрока (.+)$/, "$1's marker"],
    [/^Шаг (\d+) из (\d+)$/, "Step $1 of $2"],
    [/^(\d+) × (\d+) · сеть$/, "$1 × $2 · multiplayer"],
    [/^(\d+) × (\d+) · обучение$/, "$1 × $2 · tutorial"],
    [/^Не удалось найти гарантированно логическое поле за (\d+) попыток\. Создано обычное поле\.$/, "Could not find a guaranteed no-guess board in $1 attempts. A standard board was created."],
    [/^Создано поле, прошедшее проверку на решение без угадывания\. Использовано попыток: (\d+)\.$/, "Created a board verified as solvable without guessing. Attempts used: $1."],
    [/^Хозяин создаёт поле с безопасным первым ходом: строка (\d+), столбец (\d+)…$/, "The host is generating a board with a safe first move at row $1, column $2…"],
    [/^Поле обезврежено за (.+)\. Отличная работа!$/, "Board cleared in $1. Great work!"],
    [/^(.+) открыл мину\. Партия окончена\.$/, "$1 opened a mine. Game over."],
    [/^(.+) открыл клетку\.$/, "$1 opened a cell."],
    [/^(.+) изменил флаг\.$/, "$1 changed a flag."],
    [/^Некорректный вес: (.+)$/, "Invalid weight: $1"],
    [/^Некорректный тип мины (\d+)\.$/, "Invalid mine type $1."],
    [/^Индекс мины (\d+) находится за пределами поля\.$/, "Mine index $1 is outside the board."],
    [/^В клетке (\d+) указано несколько мин\.$/, "Cell $1 contains multiple mines."],
    [/^Неизвестный тип мины: (.+)\.$/, "Unknown mine type: $1."],
    [/^Укажите корректный вес в строке (\d+)\. Используйте число или дробь вида 1\/3\.$/, "Enter a valid weight in row $1. Use a number or a fraction such as 1/3."],
    [/^Количество мин в строке (\d+) должно быть целым и больше нуля\.$/, "The mine count in row $1 must be a positive integer."],
    [/^Укажите название флага (\d+)\.$/, "Enter a name for flag $1."],
    [/^Флаг «(.+)» должен подходить хотя бы одному типу мин\.$/, "Flag “$1” must be compatible with at least one mine type."],
    [/^Не удалось применить настройки прежнего хозяина: (.+)$/, "Could not apply the previous host's settings: $1"],
    [/^Не удалось показать настройки комнаты: (.+)$/, "Could not display room settings: $1"],
    [/^Не удалось загрузить defaul_setting\.json \((.+)\)\. Использованы встроенные настройки\.(.*)$/, "Could not load defaul_setting.json ($1). Built-in settings were used.$2"],
    [/^Без угадывания, до (\d+) попыток(, с количеством мин)?$/, (_m, count, knows) => `No guessing, up to ${count} attempts${knows ? ", using mine counts" : ""}`]
  ];

  const dynamicEn = [
    [/^Variant (\d+) of (\d+)$/, "Раскладка $1 из $2"],
    [/^Scanner offsets \(row, column\): (.+)$/, "Смещения сканера (строка, столбец): $1"],
    [/^Scanner reading: (.+)$/, "Замер сканера: $1"],
    [/^of (\d+) cells$/, "из $1 клеток"],
    [/^Mine (\d+): (.+)$/, "Мина $1: $2"],
    [/^Offset: row (-?\d+), column (-?\d+)$/, "Смещение: строка $1, столбец $2"],
    [/^Row (\d+), column (\d+): closed$/, "Строка $1, столбец $2: закрыто"],
    [/^Mine weighing (.+)$/, "Мина весом $1"],
    [/^Visible mine weight sum: (.+)$/, "Сумма соседних мин: $1"],
    [/^Cell with “(.+)” flag$/, "Клетка с флагом «$1»"],
    [/^Debug: mine weighing (.+)$/, "Debug: мина весом $1"],
    [/^Mines: (.+)$/, "Мины: $1"],
    [/^(.+)\. Compatible mines: (.+)$/, "$1. Подходит для мин: $2"],
    [/^(.+) · you$/, "$1 · вы"],
    [/^(.+)'s marker$/, "Метка игрока $1"],
    [/^Step (\d+) of (\d+)$/, "Шаг $1 из $2"],
    [/^(\d+) × (\d+) · multiplayer$/, "$1 × $2 · сеть"],
    [/^(\d+) × (\d+) · tutorial$/, "$1 × $2 · обучение"],
    [/^Could not find a guaranteed no-guess board in (\d+) attempts\. A standard board was created\.$/, "Не удалось найти гарантированно логическое поле за $1 попыток. Создано обычное поле."],
    [/^Created a board verified as solvable without guessing\. Attempts used: (\d+)\.$/, "Создано поле, прошедшее проверку на решение без угадывания. Использовано попыток: $1."],
    [/^The host is generating a board with a safe first move at row (\d+), column (\d+)…$/, "Хозяин создаёт поле с безопасным первым ходом: строка $1, столбец $2…"],
    [/^Board cleared in (.+)\. Great work!$/, "Поле обезврежено за $1. Отличная работа!"],
    [/^(.+) opened a mine\. Game over\.$/, "$1 открыл мину. Партия окончена."],
    [/^(.+) opened a cell\.$/, "$1 открыл клетку."],
    [/^(.+) changed a flag\.$/, "$1 изменил флаг."],
    [/^Invalid weight: (.+)$/, "Некорректный вес: $1"],
    [/^Invalid mine type (\d+)\.$/, "Некорректный тип мины $1."],
    [/^Mine index (\d+) is outside the board\.$/, "Индекс мины $1 находится за пределами поля."],
    [/^Cell (\d+) contains multiple mines\.$/, "В клетке $1 указано несколько мин."],
    [/^Unknown mine type: (.+)\.$/, "Неизвестный тип мины: $1."],
    [/^Enter a valid weight in row (\d+)\. Use a number or a fraction such as 1\/3\.$/, "Укажите корректный вес в строке $1. Используйте число или дробь вида 1/3."],
    [/^The mine count in row (\d+) must be a positive integer\.$/, "Количество мин в строке $1 должно быть целым и больше нуля."],
    [/^Enter a name for flag (\d+)\.$/, "Укажите название флага $1."],
    [/^Flag “(.+)” must be compatible with at least one mine type\.$/, "Флаг «$1» должен подходить хотя бы одному типу мин."],
    [/^No guessing, up to (\d+) attempts(, using mine counts)?$/, (_m, count, knows) => `Без угадывания, до ${count} попыток${knows ? ", с количеством мин" : ""}`]
  ];

  let language = readStoredLanguage();
  let translating = false;

  function readStoredLanguage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "ru" || stored === "en") return stored;
    } catch { /* Use the edition's default when storage is unavailable. */ }
    return document.documentElement.hasAttribute("data-single-player") ? "en" : "ru";
  }

  function translateValue(value, target = language) {
    if (!value) return value;
    const direct = target === "en" ? ruToEn : enToRu;
    if (direct.has(value)) return direct.get(value);
    const rules = target === "en" ? dynamicRu : dynamicEn;
    for (const [pattern, replacement] of rules) {
      if (pattern.test(value)) return value.replace(pattern, replacement);
    }
    return value;
  }

  function translateTextNode(node) {
    const match = node.nodeValue.match(/^(\s*)(.*?)(\s*)$/s);
    if (!match || !match[2]) return;
    const translated = translateValue(match[2]);
    if (translated !== match[2]) node.nodeValue = `${match[1]}${translated}${match[3]}`;
  }

  function translateElement(element) {
    attributes.forEach(attribute => {
      if (!element.hasAttribute(attribute)) return;
      const current = element.getAttribute(attribute);
      const translated = translateValue(current);
      if (translated !== current) element.setAttribute(attribute, translated);
    });
  }

  function translateTree(root = document) {
    if (translating) return;
    translating = true;
    try {
      if (root.nodeType === Node.TEXT_NODE) translateTextNode(root);
      if (root.nodeType === Node.ELEMENT_NODE) translateElement(root);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeType === Node.TEXT_NODE) translateTextNode(node);
        else translateElement(node);
      }
      const hostName = document.querySelector("#hostNameInput");
      const guestName = document.querySelector("#guestNameInput");
      if (hostName && ["Хозяин", "Host"].includes(hostName.value)) hostName.value = language === "en" ? "Host" : "Хозяин";
      if (guestName && ["Игрок", "Player"].includes(guestName.value)) guestName.value = language === "en" ? "Player" : "Игрок";
    } finally {
      translating = false;
    }
  }

  function updateLanguageButtons() {
    document.querySelectorAll("[data-language]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
  }

  function setLanguage(nextLanguage) {
    if (nextLanguage !== "ru" && nextLanguage !== "en") return;
    language = nextLanguage;
    document.documentElement.lang = language;
    document.title = language === "en" ? "Weighted Minesweeper" : "Весовой сапёр";
    try { localStorage.setItem(STORAGE_KEY, language); } catch { /* Language still works for this page. */ }
    translateTree(document.body);
    updateLanguageButtons();
    window.dispatchEvent(new CustomEvent("languagechange", { detail: { language } }));
  }

  const observer = new MutationObserver(mutations => {
    if (translating) return;
    mutations.forEach(mutation => {
      if (mutation.type === "characterData") translateTree(mutation.target);
      else if (mutation.type === "attributes") translateElement(mutation.target);
      else mutation.addedNodes.forEach(translateTree);
    });
  });

  window.i18n = { get language() { return language; }, setLanguage, translate: translateValue, refresh: translateTree };
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-language]").forEach(button => {
      button.addEventListener("click", () => setLanguage(button.dataset.language));
    });
    setLanguage(language);
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes });
  });
})();
