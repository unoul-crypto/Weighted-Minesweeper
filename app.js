"use strict";

const DEFAULT_VISION_OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],             [0, 1],
  [1, -1],  [1, 0],   [1, 1]
];
const CROSS_SCAN_OFFSETS = [[-1, 0], [0, -1], [0, 1], [1, 0]];
const DEFAULT_SCANNER_CHARGES = 2;
const MASK_RADIUS = 3;
const SINGLE_PLAYER_BUILD = document.documentElement.hasAttribute("data-single-player");
const SIGNED_MINE_TYPES = [
  { symbol: "+", id: "quick-positive", weight: { numerator: 1n, denominator: 1n }, name: "+1", color: "#c8f44c" },
  { symbol: "-", id: "quick-negative", weight: { numerator: -1n, denominator: 1n }, name: "−1", color: "#ff646f" }
];
const QUICK_PLAY_SETTINGS = { rows: 7, columns: 7, mineCounts: { "+": 5, "-": 2 } };
const elements = {
  modePanel: document.querySelector("#modePanel"),
  modeTitle: document.querySelector("#modeTitle"),
  scannerLevelsPanel: document.querySelector("#scannerLevelsPanel"),
  scannerLevelsTitle: document.querySelector("#scannerLevelsTitle"),
  scannerLevelActions: document.querySelector("#scannerLevelActions"),
  networkPanel: document.querySelector("#networkPanel"),
  setupPanel: document.querySelector("#setupPanel"),
  gamePanel: document.querySelector("#gamePanel"),
  quickPlayButton: document.querySelector("#quickPlayButton"),
  scannerChallengeButton: document.querySelector("#scannerChallengeButton"),
  singlePlayerButton: document.querySelector("#singlePlayerButton"),
  menuTutorialButton: document.querySelector("#menuTutorialButton"),
  networkPlayerButton: document.querySelector("#networkPlayerButton"),
  networkForms: document.querySelector("#networkForms"),
  networkWaiting: document.querySelector("#networkWaiting"),
  hostNameInput: document.querySelector("#hostNameInput"),
  hostPasswordInput: document.querySelector("#hostPasswordInput"),
  guestNameInput: document.querySelector("#guestNameInput"),
  guestPasswordInput: document.querySelector("#guestPasswordInput"),
  roomCodeInput: document.querySelector("#roomCodeInput"),
  createRoomButton: document.querySelector("#createRoomButton"),
  joinRoomButton: document.querySelector("#joinRoomButton"),
  waitingRoomCode: document.querySelector("#waitingRoomCode"),
  waitingTitle: document.querySelector("#waitingTitle"),
  waitingText: document.querySelector("#waitingText"),
  waitingPlayers: document.querySelector("#waitingPlayers"),
  waitingSettingsPreview: document.querySelector("#waitingSettingsPreview"),
  networkError: document.querySelector("#networkError"),
  networkRoomBar: document.querySelector("#networkRoomBar"),
  networkRoomHint: document.querySelector("#networkRoomHint"),
  hostRoomCode: document.querySelector("#hostRoomCode"),
  hostPlayers: document.querySelector("#hostPlayers"),
  networkGameBar: document.querySelector("#networkGameBar"),
  gameRoomCode: document.querySelector("#gameRoomCode"),
  gamePlayers: document.querySelector("#gamePlayers"),
  gameSettingsPreview: document.querySelector("#gameSettingsPreview"),
  networkMarkerHelp: document.querySelector("#networkMarkerHelp"),
  rowsInput: document.querySelector("#rowsInput"),
  columnsInput: document.querySelector("#columnsInput"),
  logicModeInput: document.querySelector("#logicModeInput"),
  logicAttemptsInput: document.querySelector("#logicAttemptsInput"),
  solverCountsInput: document.querySelector("#solverCountsInput"),
  visionGrid: document.querySelector("#visionGrid"),
  resetVisionButton: document.querySelector("#resetVisionButton"),
  visionSolverNote: document.querySelector("#visionSolverNote"),
  scannerSettings: document.querySelector("#scannerSettings"),
  scannerGrid: document.querySelector("#scannerGrid"),
  scannerChargeInput: document.querySelector("#scannerChargeInput"),
  resetScannerButton: document.querySelector("#resetScannerButton"),
  clearScannerButton: document.querySelector("#clearScannerButton"),
  tutorialButton: document.querySelector("#tutorialButton"),
  tutorialOverlay: document.querySelector("#tutorialOverlay"),
  tutorialSpotlight: document.querySelector("#tutorialSpotlight"),
  tutorialCard: document.querySelector("#tutorialCard"),
  tutorialProgress: document.querySelector("#tutorialProgress"),
  tutorialTitle: document.querySelector("#tutorialTitle"),
  tutorialText: document.querySelector("#tutorialText"),
  tutorialCloseButton: document.querySelector("#tutorialCloseButton"),
  tutorialBackButton: document.querySelector("#tutorialBackButton"),
  tutorialNextButton: document.querySelector("#tutorialNextButton"),
  saveSettingsButton: document.querySelector("#saveSettingsButton"),
  loadSettingsButton: document.querySelector("#loadSettingsButton"),
  loadWorldButton: document.querySelector("#loadWorldButton"),
  settingsFileInput: document.querySelector("#settingsFileInput"),
  worldFileInput: document.querySelector("#worldFileInput"),
  mineTypes: document.querySelector("#mineTypes"),
  mineTypeTemplate: document.querySelector("#mineTypeTemplate"),
  flagTypes: document.querySelector("#flagTypes"),
  flagTypeTemplate: document.querySelector("#flagTypeTemplate"),
  addMineTypeButton: document.querySelector("#addMineTypeButton"),
  addFlagTypeButton: document.querySelector("#addFlagTypeButton"),
  startButton: document.querySelector("#startButton"),
  newGameButton: document.querySelector("#newGameButton"),
  playAgainButton: document.querySelector("#playAgainButton"),
  challengeRetryButton: document.querySelector("#challengeRetryButton"),
  challengeVariantButton: document.querySelector("#challengeVariantButton"),
  challengeLevelsButton: document.querySelector("#challengeLevelsButton"),
  challengeNextLevelButton: document.querySelector("#challengeNextLevelButton"),
  quickPlayHint: document.querySelector("#quickPlayHint"),
  quickPlayMineCounts: document.querySelector("#quickPlayMineCounts"),
  scannerChallengeHint: document.querySelector("#scannerChallengeHint"),
  scannerChallengeHintText: document.querySelector("#scannerChallengeHintText"),
  scannerChallengeMineCounts: document.querySelector("#scannerChallengeMineCounts"),
  scannerControls: document.querySelector("#scannerControls"),
  scanButton: document.querySelector("#scanButton"),
  scannerCharges: document.querySelector("#scannerCharges"),
  scannerHelp: document.querySelector("#scannerHelp"),
  scannerMaskDetails: document.querySelector("#scannerMaskDetails"),
  scannerMaskPreview: document.querySelector("#scannerMaskPreview"),
  debugButton: document.querySelector("#debugButton"),
  saveWorldButton: document.querySelector("#saveWorldButton"),
  setupError: document.querySelector("#setupError"),
  mineTotal: document.querySelector("#mineTotal"),
  cellTotal: document.querySelector("#cellTotal"),
  board: document.querySelector("#board"),
  flagLegend: document.querySelector("#flagLegend"),
  mineStat: document.querySelector("#mineStat"),
  flagStat: document.querySelector("#flagStat"),
  timeStat: document.querySelector("#timeStat"),
  gameTitle: document.querySelector("#gameTitle"),
  gameBoardLabel: document.querySelector("#gameBoardLabel"),
  gameMessage: document.querySelector("#gameMessage")
};

const state = {
  rows: 0,
  columns: 0,
  mineDefinitions: [],
  flagDefinitions: [],
  selectedFlagId: null,
  logicMode: true,
  logicAttempts: 60,
  solverKnowsCounts: true,
  visionOffsets: DEFAULT_VISION_OFFSETS.map(offset => [...offset]),
  scannerOffsets: [],
  scannerChargeLimit: DEFAULT_SCANNER_CHARGES,
  scannedCells: new Set(),
  visibleCellCache: [],
  totalMines: 0,
  cells: [],
  started: false,
  ended: false,
  quickPlay: false,
  scannerChallenge: null,
  debug: false,
  flags: 0,
  revealed: 0,
  seconds: 0,
  timerId: null
};

let mineTypeSequence = 0;
let flagTypeSequence = 0;
let tutorialIndex = 0;
let tutorialTarget = null;
let tutorialReturnFocus = null;
let tutorialHasWorld = false;
let hostSettingsSyncTimer = null;
let scannerArmed = false;

const networkSession = {
  mode: null,
  pendingEntry: null,
  clientId: null,
  playerId: null,
  roomCode: null,
  isHost: false,
  room: null,
  events: null,
  boardSignature: null,
  settingsViewSignature: null,
  generatingFirstMoveKey: null
};

function addMineType(weight = "1", count = 5) {
  const row = elements.mineTypeTemplate.content.firstElementChild.cloneNode(true);
  row.dataset.mineTypeId = `mine-${++mineTypeSequence}`;
  row.querySelector(".weight-input").value = weight;
  row.querySelector(".count-input").value = count;
  row.querySelector(".remove-type-button").addEventListener("click", () => {
    if (elements.mineTypes.children.length === 1) {
      showSetupError("На поле должен быть хотя бы один тип мин.");
      return;
    }
    row.remove();
    syncFlagMatchOptions();
    updateSummary();
    scheduleHostSettingsSync();
  });
  row.querySelectorAll("input").forEach(input => input.addEventListener("input", () => {
    updateSummary();
    syncFlagMatchOptions();
    scheduleHostSettingsSync();
  }));
  elements.mineTypes.append(row);
  syncFlagMatchOptions();
  updateSummary();
  return row;
}

function addFlagType(name = "Новый флаг", color = "#c8f44c") {
  const card = elements.flagTypeTemplate.content.firstElementChild.cloneNode(true);
  card.dataset.flagTypeId = `flag-${++flagTypeSequence}`;
  card.querySelector(".flag-name-input").value = name;
  card.querySelector(".flag-color-input").value = color;
  card.querySelector(".remove-flag-button").addEventListener("click", () => {
    if (elements.flagTypes.children.length === 1) {
      showSetupError("Должен остаться хотя бы один тип флага.");
      return;
    }
    card.remove();
    scheduleHostSettingsSync();
  });
  card.querySelectorAll(".flag-name-input, .flag-color-input").forEach(input => {
    input.addEventListener("input", scheduleHostSettingsSync);
  });
  elements.flagTypes.append(card);
  syncFlagMatchOptions();
  return card;
}

function syncFlagMatchOptions() {
  const mineRows = [...elements.mineTypes.querySelectorAll(".mine-row")];
  [...elements.flagTypes.querySelectorAll(".flag-type-card")].forEach(card => {
    const options = card.querySelector(".flag-match-options");
    const previous = new Map([...options.querySelectorAll("input")].map(input => [input.value, input.checked]));
    options.replaceChildren();
    mineRows.forEach((mineRow, index) => {
      const mineId = mineRow.dataset.mineTypeId;
      const rawWeight = mineRow.querySelector(".weight-input").value.trim() || "?";
      const label = document.createElement("label");
      label.className = "match-option";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = mineId;
      input.checked = previous.has(mineId) ? previous.get(mineId) : true;
      input.addEventListener("change", scheduleHostSettingsSync);
      const text = document.createElement("span");
      text.textContent = `Мина ${index + 1}: ${rawWeight}`;
      label.append(input, text);
      options.append(label);
    });
  });
}

function offsetKey(rowOffset, columnOffset) {
  return `${rowOffset},${columnOffset}`;
}

function getMaskOffsets(grid) {
  return [...grid.querySelectorAll(".vision-cell.selected")]
    .map(button => [Number(button.dataset.rowOffset), Number(button.dataset.columnOffset)]);
}

function isDefaultVision(offsets = getMaskOffsets(elements.visionGrid)) {
  const current = new Set(offsets.map(offset => offsetKey(offset[0], offset[1])));
  const defaults = new Set(DEFAULT_VISION_OFFSETS.map(offset => offsetKey(offset[0], offset[1])));
  return current.size === defaults.size && [...current].every(key => defaults.has(key));
}

function setVisionOffsets(offsets) {
  setMaskOffsets(elements.visionGrid, offsets);
  updateVisionSettings();
}

function updateVisionSettings() {
  syncVisionSolverState();
  scheduleHostSettingsSync();
}

function setMaskOffsets(grid, offsets) {
  const selected = new Set(offsets.map(offset => offsetKey(offset[0], offset[1])));
  grid.querySelectorAll(".vision-cell:not(.center)").forEach(button => {
    const active = selected.has(offsetKey(Number(button.dataset.rowOffset), Number(button.dataset.columnOffset)));
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function createMaskEditor(grid, defaultOffsets, onChange) {
  const fragment = document.createDocumentFragment();
  for (let rowOffset = -MASK_RADIUS; rowOffset <= MASK_RADIUS; rowOffset += 1) {
    for (let columnOffset = -MASK_RADIUS; columnOffset <= MASK_RADIUS; columnOffset += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "vision-cell";
      button.dataset.rowOffset = rowOffset;
      button.dataset.columnOffset = columnOffset;
      button.setAttribute("role", "gridcell");
      if (rowOffset === 0 && columnOffset === 0) {
        button.classList.add("center");
        button.disabled = true;
        button.textContent = "●";
        button.setAttribute("aria-label", "Центральная клетка");
      } else {
        button.setAttribute("aria-label", `Смещение: строка ${rowOffset}, столбец ${columnOffset}`);
        button.addEventListener("click", () => {
          const active = button.classList.toggle("selected");
          button.setAttribute("aria-pressed", String(active));
          onChange?.();
        });
      }
      fragment.append(button);
    }
  }
  grid.append(fragment);
  setMaskOffsets(grid, defaultOffsets);
  onChange?.();
}

function syncVisionSolverState() {
  const custom = !isDefaultVision();
  elements.visionSolverNote.textContent = custom
    ? "Решатель поддерживает эту маску. Сложные широкие маски могут потребовать больше попыток."
    : "Для стандартной маски используется прежний быстрый режим решателя.";
  syncLogicAttemptsState();
}

function readInteger(input, fallback = 0) {
  const value = Number(input.value);
  return Number.isInteger(value) ? value : fallback;
}

function parseWeight(value) {
  const normalized = value.trim().replace(",", ".");
  if (normalized === "") return null;

  const fractionMatch = normalized.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if (fractionMatch) {
    const denominator = BigInt(fractionMatch[2]);
    if (denominator === 0n) return null;
    return normalizeRational(BigInt(fractionMatch[1]), denominator);
  }

  const decimalMatch = normalized.match(/^([+-]?)(\d+)(?:\.(\d+))?$/);
  if (!decimalMatch) return null;
  const fractionalDigits = decimalMatch[3] || "";
  const denominator = 10n ** BigInt(fractionalDigits.length);
  const sign = decimalMatch[1] === "-" ? -1n : 1n;
  const numerator = sign * BigInt(decimalMatch[2] + fractionalDigits);
  return normalizeRational(numerator, denominator);
}

function greatestCommonDivisor(left, right) {
  left = left < 0n ? -left : left;
  right = right < 0n ? -right : right;
  while (right !== 0n) [left, right] = [right, left % right];
  return left;
}

function normalizeRational(numerator, denominator) {
  if (denominator < 0n) {
    numerator = -numerator;
    denominator = -denominator;
  }
  if (numerator === 0n) return { numerator: 0n, denominator: 1n };
  const divisor = greatestCommonDivisor(numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

function addRationals(left, right) {
  return normalizeRational(
    left.numerator * right.denominator + right.numerator * left.denominator,
    left.denominator * right.denominator
  );
}

function subtractRationals(left, right) {
  return addRationals(left, { numerator: -right.numerator, denominator: right.denominator });
}

function rationalsEqual(left, right) {
  return left.numerator === right.numerator && left.denominator === right.denominator;
}

function compareRationals(left, right) {
  const difference = left.numerator * right.denominator - right.numerator * left.denominator;
  return difference < 0n ? -1 : (difference > 0n ? 1 : 0);
}

function multiplyRational(value, multiplier) {
  return normalizeRational(value.numerator * BigInt(multiplier), value.denominator);
}

function updateSummary() {
  const rows = Math.max(0, readInteger(elements.rowsInput));
  const columns = Math.max(0, readInteger(elements.columnsInput));
  const total = [...elements.mineTypes.querySelectorAll(".count-input")]
    .reduce((sum, input) => sum + Math.max(0, readInteger(input)), 0);
  elements.mineTotal.textContent = String(total);
  elements.cellTotal.textContent = `из ${rows * columns} клеток`;
  elements.setupError.classList.remove("success");
  elements.setupError.textContent = "";
}

function showSetupError(message) {
  elements.setupError.classList.remove("success");
  elements.setupError.textContent = message;
}

function isValidScannerChargeLimit(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function validateSettings() {
  const rows = readInteger(elements.rowsInput);
  const columns = readInteger(elements.columnsInput);
  if (columns < 3 || columns > 35 || rows < 3 || rows > 30) {
    return { error: "Размер поля: от 3 × 3 до 35 × 30 клеток." };
  }
  const logicAttempts = readInteger(elements.logicAttemptsInput);
  if (elements.logicModeInput.checked && (logicAttempts < 1 || logicAttempts > 1000)) {
    return { error: "Количество попыток логической генерации: от 1 до 1000." };
  }
  const visionOffsets = getMaskOffsets(elements.visionGrid);
  const scannerOffsets = networkSession.mode === "network" ? [] : getMaskOffsets(elements.scannerGrid);
  const scannerChargeLimit = networkSession.mode === "network" ? DEFAULT_SCANNER_CHARGES : elements.scannerChargeInput.valueAsNumber;
  if (!isValidScannerChargeLimit(scannerChargeLimit)) {
    return { error: "Укажите целое неотрицательное число зарядов сканера." };
  }

  const definitions = [];
  const rowsElements = [...elements.mineTypes.querySelectorAll(".mine-row")];
  for (let index = 0; index < rowsElements.length; index += 1) {
    const weight = parseWeight(rowsElements[index].querySelector(".weight-input").value);
    const count = readInteger(rowsElements[index].querySelector(".count-input"));
    if (!weight) return { error: `Укажите корректный вес в строке ${index + 1}. Используйте число или дробь вида 1/3.` };
    if (count < 1) return { error: `Количество мин в строке ${index + 1} должно быть целым и больше нуля.` };
    definitions.push({ id: rowsElements[index].dataset.mineTypeId, weight, count });
  }

  const totalMines = definitions.reduce((sum, item) => sum + item.count, 0);
  if (totalMines < 1) return { error: "Добавьте хотя бы одну мину." };
  if (totalMines >= rows * columns) return { error: "Мин должно быть меньше, чем клеток на поле." };

  const flagDefinitions = [];
  const flagCards = [...elements.flagTypes.querySelectorAll(".flag-type-card")];
  for (let index = 0; index < flagCards.length; index += 1) {
    const name = flagCards[index].querySelector(".flag-name-input").value.trim();
    const color = flagCards[index].querySelector(".flag-color-input").value;
    const mineTypeIds = [...flagCards[index].querySelectorAll(".flag-match-options input:checked")].map(input => input.value);
    if (!name) return { error: `Укажите название флага ${index + 1}.` };
    if (mineTypeIds.length === 0) return { error: `Флаг «${name}» должен подходить хотя бы одному типу мин.` };
    flagDefinitions.push({ id: flagCards[index].dataset.flagTypeId, name, color, mineTypeIds });
  }
  if (flagDefinitions.length === 0) return { error: "Добавьте хотя бы один тип флага." };
  return { rows, columns, mineDefinitions: definitions, flagDefinitions, totalMines, logicMode: elements.logicModeInput.checked, logicAttempts, solverKnowsCounts: elements.solverCountsInput.checked, visionOffsets, scannerOffsets, scannerChargeLimit };
}

function beginGame() {
  const settings = validateSettings();
  if (settings.error) {
    showSetupError(settings.error);
    return;
  }
  startBoard(settings);
}

function createSignedBoardSettings({ rows, columns, mineCounts }) {
  const mineDefinitions = SIGNED_MINE_TYPES.map(({ symbol, id, weight }) => ({ id, weight, count: mineCounts[symbol] }));
  const flagDefinitions = SIGNED_MINE_TYPES.map(({ id, name, color }) => ({ id: `${id}-flag`, name, color, mineTypeIds: [id] }));
  return {
    rows,
    columns,
    mineDefinitions,
    flagDefinitions,
    totalMines: mineDefinitions.reduce((total, mine) => total + mine.count, 0),
    logicMode: true,
    logicAttempts: 60,
    solverKnowsCounts: true,
    visionOffsets: DEFAULT_VISION_OFFSETS,
    scannerOffsets: CROSS_SCAN_OFFSETS,
    scannerChargeLimit: DEFAULT_SCANNER_CHARGES
  };
}

function startQuickPlay() {
  networkSession.mode = "single";
  restoreLocalControls();
  startBoard(createSignedBoardSettings(QUICK_PLAY_SETTINGS), { quickPlay: true });
}

function showScannerChallengeLevels() {
  stopTimer();
  scannerArmed = false;
  setVisibleMainPanel(elements.scannerLevelsPanel);
  elements.scannerLevelsTitle.focus({ preventScroll: true });
  elements.scannerLevelsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function createScannerLevelButtons() {
  SCANNER_CHALLENGES.forEach((level, levelIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mode-card scanner-level-card";
    const title = document.createElement("strong");
    title.textContent = level.name;
    const description = document.createElement("small");
    description.textContent = level.description;
    button.append(title, description);
    button.addEventListener("click", () => startScannerChallenge(levelIndex));
    elements.scannerLevelActions.append(button);
  });
}

function startScannerChallenge(levelIndex, variantIndex = 0) {
  const { grid, suggestedCell } = SCANNER_CHALLENGES[levelIndex].variants[variantIndex];
  networkSession.mode = "single";
  restoreLocalControls();
  const opening = grid.join("");
  const symbols = [...opening];
  const mineCounts = Object.fromEntries(SIGNED_MINE_TYPES.map(({ symbol }) => [symbol, symbols.filter(cell => cell === symbol).length]));
  const settings = createSignedBoardSettings({ rows: grid.length, columns: grid[0].length, mineCounts });
  startBoard({ ...settings, logicMode: false }, { scannerChallenge: { levelIndex, variantIndex } });

  const [positiveMine, negativeMine] = state.mineDefinitions;
  const minesBySymbol = { "+": positiveMine, "-": negativeMine };
  applyMineLayout(symbols.flatMap((symbol, index) => {
    const mine = minesBySymbol[symbol];
    return mine ? [{ index, typeId: mine.id, weight: mine.weight }] : [];
  }));
  state.started = true;
  state.cells.forEach(cell => {
    if (opening[cell.index] === "o") revealSafeCell(cell);
  });
  if (suggestedCell !== undefined) {
    const target = state.cells[suggestedCell].element;
    target.classList.add("scan-suggestion");
    target.setAttribute("aria-description", "Suggested first scan");
  }
  updateScannerControls();
  state.cells[suggestedCell ?? opening.indexOf("o")].element.focus({ preventScroll: true });
  startTimer();
}

function formatSignedMineCounts(definitions) {
  return SIGNED_MINE_TYPES.map(({ id, name }) => {
    const { count } = definitions.find(mine => mine.id === id);
    return `${count} × (${name})`;
  }).join(" · ");
}

function startBoard(settings, { quickPlay = false, scannerChallenge = null } = {}) {
  stopTimer();
  Object.assign(state, {
    rows: settings.rows,
    columns: settings.columns,
    mineDefinitions: settings.mineDefinitions,
    flagDefinitions: settings.flagDefinitions,
    selectedFlagId: settings.flagDefinitions[0].id,
    logicMode: settings.logicMode,
    logicAttempts: settings.logicAttempts,
    solverKnowsCounts: settings.solverKnowsCounts,
    visionOffsets: settings.visionOffsets.map(offset => [...offset]),
    scannerOffsets: settings.scannerOffsets.map(offset => [...offset]),
    scannerChargeLimit: settings.scannerChargeLimit,
    visibleCellCache: [],
    totalMines: settings.totalMines,
    cells: [],
    started: false,
    ended: false,
    quickPlay,
    scannerChallenge,
    debug: false,
    flags: 0,
    revealed: 0,
    seconds: 0
  });

  setVisibleMainPanel(elements.gamePanel);
  elements.playAgainButton.hidden = true;
  elements.challengeNextLevelButton.hidden = true;
  elements.quickPlayHint.hidden = !quickPlay;
  if (quickPlay) elements.quickPlayMineCounts.textContent = formatSignedMineCounts(state.mineDefinitions);
  setScannerChallengeControls(scannerChallenge);
  elements.debugButton.setAttribute("aria-pressed", "false");
  elements.debugButton.innerHTML = '<span class="eye-icon" aria-hidden="true">◉</span> Показать мины';
  elements.gameTitle.textContent = scannerChallenge ? SCANNER_CHALLENGES[scannerChallenge.levelIndex].name : `${state.columns} × ${state.rows}`;
  elements.gameMessage.className = "game-message";
  elements.gameMessage.textContent = "";
  createEmptyBoard();
  renderFlagLegend();
  updateStats();
  state.cells[0].element.focus({ preventScroll: true });
  elements.gamePanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function createEmptyBoard() {
  state.scannedCells.clear();
  scannerArmed = false;
  elements.board.replaceChildren();
  elements.board.style.gridTemplateColumns = `repeat(${state.columns}, var(--cell-size))`;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < state.rows * state.columns; index += 1) {
    const row = Math.floor(index / state.columns);
    const column = index % state.columns;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cell";
    button.dataset.index = index;
    button.setAttribute("role", "gridcell");
    button.setAttribute("aria-label", `Строка ${row + 1}, столбец ${column + 1}: закрыто`);
    button.addEventListener("click", () => {
      if (scannerArmed) scanCell(index);
      else openCell(index);
    });
    button.addEventListener("contextmenu", event => {
      event.preventDefault();
      toggleFlag(index);
    });
    button.addEventListener("auxclick", event => {
      if (event.button !== 1) return;
      event.preventDefault();
      placeNetworkMarker(index);
    });
    button.addEventListener("mousedown", event => {
      if (event.button === 1 && isActiveNetworkGame()) event.preventDefault();
    });
    state.cells.push({ index, row, column, mine: false, mineTypeId: null, weight: null, sum: normalizeRational(0n, 1n), visibleMines: 0, revealed: false, flagTypeId: null, element: button });
    fragment.append(button);
  }
  elements.board.append(fragment);
  buildVisibleCellCache();
  renderScannerMask(state.scannerOffsets);
  updateScannerControls();
}

function placeMines(safeIndex) {
  const attemptLimit = state.logicAttempts;
  let solvable = false;
  let attempts = state.logicMode ? attemptLimit : 1;
  let attemptedCount = 0;
  while (attempts > 0) {
    attemptedCount += 1;
    applyMineLayout(createRandomLayout(safeIndex));
    if (!state.logicMode || isLogicallySolvable(safeIndex)) {
      solvable = true;
      break;
    }
    attempts -= 1;
  }
  if (state.logicMode && !solvable) {
    applyMineLayout(createRandomLayout(safeIndex));
    elements.gameMessage.className = "game-message visible info";
    elements.gameMessage.textContent = `Не удалось найти гарантированно логическое поле за ${attemptedCount} попыток. Создано обычное поле.`;
  } else if (state.logicMode) {
    elements.gameMessage.className = "game-message visible info";
    elements.gameMessage.textContent = `Создано поле, прошедшее проверку на решение без угадывания. Использовано попыток: ${attemptedCount}.`;
  }
  state.started = true;
  startTimer();
  renderDebugState();
}

function createRandomLayout(safeIndex) {
  const available = state.cells.map(cell => cell.index).filter(index => index !== safeIndex);
  shuffle(available);
  const mines = state.mineDefinitions.flatMap(definition => Array.from(
    { length: definition.count },
    () => ({ typeId: definition.id, weight: definition.weight })
  ));
  shuffle(mines);
  return mines.map((mine, offset) => ({ index: available[offset], ...mine }));
}

function applyMineLayout(layout) {
  state.cells.forEach(cell => {
    cell.mine = false;
    cell.mineTypeId = null;
    cell.weight = null;
    cell.sum = normalizeRational(0n, 1n);
    cell.visibleMines = 0;
  });
  layout.forEach(mine => {
    const cell = state.cells[mine.index];
    cell.mine = true;
    cell.mineTypeId = mine.typeId;
    cell.weight = mine.weight;
  });
  state.cells.forEach(cell => {
    if (cell.mine) return;
    const neighboringMines = getVisibleCells(cell.index).filter(neighbor => neighbor.mine);
    cell.visibleMines = neighboringMines.length;
    cell.sum = sumMineWeights(neighboringMines);
  });
}

function sumMineWeights(mines) {
  return mines.reduce((sum, mine) => addRationals(sum, mine.weight), normalizeRational(0n, 1n));
}

function isLogicallySolvable(firstIndex) {
  const revealed = new Set();
  const knownMines = new Map();
  let invalidDeduction = false;
  const identifyMine = (index, typeId) => {
    const cell = state.cells[index];
    if (!cell.mine || cell.mineTypeId !== typeId) {
      invalidDeduction = true;
      return;
    }
    knownMines.set(index, typeId);
  };
  const revealSimulated = index => {
    const queue = [index];
    while (queue.length) {
      const current = queue.pop();
      const cell = state.cells[current];
      if (revealed.has(current)) continue;
      if (cell.mine) {
        invalidDeduction = true;
        continue;
      }
      revealed.add(current);
      if (cell.visibleMines === 0) {
        getVisibleCells(current).forEach(neighbor => {
          if (!revealed.has(neighbor.index) && !neighbor.mine) queue.push(neighbor.index);
        });
      }
    }
  };
  revealSimulated(firstIndex);

  for (let pass = 0; pass < state.cells.length * 2; pass += 1) {
    let progress = false;
    const knownCounts = new Map(state.mineDefinitions.map(type => [type.id, 0]));
    knownMines.forEach(typeId => knownCounts.set(typeId, knownCounts.get(typeId) + 1));
    const remainingByType = new Map(state.mineDefinitions.map(type => [
      type.id,
      state.solverKnowsCounts ? type.count - knownCounts.get(type.id) : state.cells.length
    ]));
    const unknownCells = state.cells.filter(cell => !revealed.has(cell.index) && !knownMines.has(cell.index));
    const remainingMineTotal = [...remainingByType.values()].reduce((sum, count) => sum + count, 0);

    if (state.solverKnowsCounts && remainingMineTotal === 0 && unknownCells.length > 0) {
      unknownCells.forEach(cell => revealSimulated(cell.index));
      progress = true;
    } else if (state.solverKnowsCounts && unknownCells.length === remainingMineTotal && remainingMineTotal > 0) {
      const possibleTypes = state.mineDefinitions.filter(type => remainingByType.get(type.id) > 0);
      if (possibleTypes.length === 1) {
        unknownCells.forEach(cell => identifyMine(cell.index, possibleTypes[0].id));
        progress = true;
      }
    }

    for (const revealedIndex of [...revealed]) {
      const clue = state.cells[revealedIndex];
      const neighbors = getVisibleCells(revealedIndex);
      const unknown = neighbors.filter(cell => !revealed.has(cell.index) && !knownMines.has(cell.index));
      if (unknown.length === 0) continue;
      let residual = clue.sum;
      neighbors.forEach(cell => {
        const typeId = knownMines.get(cell.index);
        if (typeId) residual = subtractRationals(residual, state.mineDefinitions.find(type => type.id === typeId).weight);
      });
      const possibleValues = enumerateLocalPossibilities(unknown.length, residual, remainingByType, 150000);
      if (!possibleValues || possibleValues.size !== 1) continue;
      const onlyValue = possibleValues.values().next().value;
      unknown.forEach(cell => {
        if (onlyValue === "safe") revealSimulated(cell.index);
        else identifyMine(cell.index, onlyValue);
      });
      progress = true;
    }
    if (invalidDeduction) return false;
    if (revealed.size === state.cells.length - state.totalMines && knownMines.size === state.totalMines) {
      return [...knownMines].every(([index, typeId]) => state.cells[index].mine && state.cells[index].mineTypeId === typeId);
    }
    if (!progress) progress = deduceFromFrontier(revealed, knownMines, revealSimulated, identifyMine);
    if (invalidDeduction) return false;
    if (!progress) return false;
  }
  return false;
}

function rationalKey(value) {
  return `${value.numerator}/${value.denominator}`;
}

function enumerateLocalPossibilities(cellCount, target, remainingByType, limit) {
  const types = state.mineDefinitions.filter(type => remainingByType.get(type.id) > 0);
  const zero = normalizeRational(0n, 1n);
  const suffixMinimumWeights = Array(types.length + 1).fill(zero);
  const suffixMaximumWeights = Array(types.length + 1).fill(zero);
  for (let index = types.length - 1; index >= 0; index -= 1) {
    suffixMinimumWeights[index] = compareRationals(types[index].weight, suffixMinimumWeights[index + 1]) < 0
      ? types[index].weight
      : suffixMinimumWeights[index + 1];
    suffixMaximumWeights[index] = compareRationals(types[index].weight, suffixMaximumWeights[index + 1]) > 0
      ? types[index].weight
      : suffixMaximumWeights[index + 1];
  }
  const memo = new Map();
  let operations = 0;
  let exceeded = false;

  function canStillReach(typeIndex, occupied, sum) {
    const free = cellCount - occupied;
    const minimum = addRationals(sum, multiplyRational(suffixMinimumWeights[typeIndex], free));
    const maximum = addRationals(sum, multiplyRational(suffixMaximumWeights[typeIndex], free));
    return compareRationals(target, minimum) >= 0 && compareRationals(target, maximum) <= 0;
  }

  function search(typeIndex, occupied, sum) {
    operations += 1;
    if (operations > limit) {
      exceeded = true;
      return null;
    }
    if (!canStillReach(typeIndex, occupied, sum)) return null;
    if (typeIndex === types.length) {
      if (!rationalsEqual(sum, target)) return null;
      return occupied < cellCount ? 1n : 0n;
    }

    const key = `${typeIndex}|${occupied}|${rationalKey(sum)}`;
    if (memo.has(key)) return memo.get(key);
    const type = types[typeIndex];
    const maximumCount = Math.min(cellCount - occupied, remainingByType.get(type.id));
    let possibleMask = null;
    for (let count = 0; count <= maximumCount; count += 1) {
      const nextSum = count === 0 ? sum : addRationals(sum, multiplyRational(type.weight, count));
      const suffixMask = search(typeIndex + 1, occupied + count, nextSum);
      if (exceeded) return null;
      if (suffixMask === null) continue;
      const typeMask = count > 0 ? 1n << BigInt(typeIndex + 1) : 0n;
      possibleMask = (possibleMask ?? 0n) | suffixMask | typeMask;
    }
    memo.set(key, possibleMask);
    return possibleMask;
  }

  const possibleMask = search(0, 0, zero);
  if (exceeded || possibleMask === null) return null;
  const possibleValues = new Set();
  if ((possibleMask & 1n) !== 0n) possibleValues.add("safe");
  types.forEach((type, index) => {
    if ((possibleMask & (1n << BigInt(index + 1))) !== 0n) possibleValues.add(type.id);
  });
  return possibleValues;
}

function deduceFromFrontier(revealed, knownMines, revealSimulated, identifyMine) {
  const knownCounts = new Map(state.mineDefinitions.map(type => [type.id, 0]));
  knownMines.forEach(typeId => knownCounts.set(typeId, knownCounts.get(typeId) + 1));
  const remaining = state.mineDefinitions.map(type => state.solverKnowsCounts
    ? type.count - knownCounts.get(type.id)
    : state.cells.length);
  if (remaining.some(count => count < 0)) return false;

  const constraintsByVariables = new Map();
  const frontier = new Set();
  for (const revealedIndex of revealed) {
    const clue = state.cells[revealedIndex];
    const neighbors = getVisibleCells(revealedIndex);
    const variables = neighbors
      .filter(cell => !revealed.has(cell.index) && !knownMines.has(cell.index))
      .map(cell => cell.index);
    if (variables.length === 0) continue;
    let target = clue.sum;
    neighbors.forEach(cell => {
      const typeId = knownMines.get(cell.index);
      if (typeId) target = subtractRationals(target, state.mineDefinitions.find(type => type.id === typeId).weight);
    });
    variables.sort((left, right) => left - right);
    const key = variables.join(",");
    const existing = constraintsByVariables.get(key);
    if (existing && !rationalsEqual(existing.target, target)) return false;
    if (!existing) {
      variables.forEach(index => frontier.add(index));
      constraintsByVariables.set(key, { variables, target });
    }
  }
  const constraints = [...constraintsByVariables.values()];
  if (constraints.length === 0) return false;

  if (!isDefaultVision(state.visionOffsets)) {
    const remainingByType = new Map(state.mineDefinitions.map((type, index) => [type.id, remaining[index]]));
    if (deduceFromConstraintDifferences(constraints, remainingByType, revealed, knownMines, revealSimulated, identifyMine)) {
      return true;
    }
  }

  const variableConstraints = new Map();
  constraints.forEach((constraint, constraintIndex) => constraint.variables.forEach(variable => {
    if (!variableConstraints.has(variable)) variableConstraints.set(variable, []);
    variableConstraints.get(variable).push(constraintIndex);
  }));
  const components = [];
  const unseen = new Set(frontier);
  while (unseen.size > 0) {
    const start = unseen.values().next().value;
    const queue = [start];
    const variables = new Set();
    const constraintIndexes = new Set();
    unseen.delete(start);
    while (queue.length) {
      const variable = queue.pop();
      variables.add(variable);
      for (const constraintIndex of variableConstraints.get(variable) || []) {
        if (constraintIndexes.has(constraintIndex)) continue;
        constraintIndexes.add(constraintIndex);
        constraints[constraintIndex].variables.forEach(other => {
          if (unseen.delete(other)) queue.push(other);
        });
      }
    }
    const groups = enumerateFrontierComponent([...variables], [...constraintIndexes].map(index => constraints[index]), remaining);
    if (!groups || groups.length === 0) return false;
    components.push({ variables: [...variables], groups });
  }

  const allUnknown = state.cells.filter(cell => !revealed.has(cell.index) && !knownMines.has(cell.index));
  const unconstrained = allUnknown.filter(cell => !frontier.has(cell.index));
  const allowedGroups = components.map(() => new Set());
  const leftoverVectors = new Map();

  if (state.solverKnowsCounts) {
    const selected = [];
    let operations = 0;
    let exceeded = false;
    function combine(componentIndex, usedCounts) {
      operations += 1;
      if (operations > 200000) { exceeded = true; return; }
      if (componentIndex === components.length) {
        const leftover = remaining.map((count, index) => count - usedCounts[index]);
        if (leftover.some(count => count < 0)) return;
        if (leftover.reduce((sum, count) => sum + count, 0) > unconstrained.length) return;
        selected.forEach((groupIndex, index) => allowedGroups[index].add(groupIndex));
        leftoverVectors.set(leftover.join(","), leftover);
        return;
      }
      components[componentIndex].groups.forEach((group, groupIndex) => {
        const next = usedCounts.map((count, index) => count + group.counts[index]);
        if (next.some((count, index) => count > remaining[index])) return;
        selected.push(groupIndex);
        combine(componentIndex + 1, next);
        selected.pop();
      });
    }
    combine(0, state.mineDefinitions.map(() => 0));
    if (exceeded || leftoverVectors.size === 0) return false;
  } else {
    components.forEach((component, index) => component.groups.forEach((group, groupIndex) => allowedGroups[index].add(groupIndex)));
  }

  const deductions = new Map();
  components.forEach((component, componentIndex) => component.variables.forEach(variable => {
    const possibleValues = new Set();
    allowedGroups[componentIndex].forEach(groupIndex => {
      component.groups[groupIndex].values.get(variable).forEach(value => possibleValues.add(value));
    });
    if (possibleValues.size === 1) deductions.set(variable, possibleValues.values().next().value);
  }));

  if (state.solverKnowsCounts && unconstrained.length > 0) {
    const leftovers = [...leftoverVectors.values()];
    if (leftovers.every(vector => vector.reduce((sum, count) => sum + count, 0) === 0)) {
      unconstrained.forEach(cell => deductions.set(cell.index, "safe"));
    } else {
      const first = leftovers[0];
      const sameVector = leftovers.every(vector => vector.every((count, index) => count === first[index]));
      const occupiedTypes = first.map((count, index) => count === unconstrained.length ? index : -1).filter(index => index >= 0);
      if (sameVector && occupiedTypes.length === 1 && first.reduce((sum, count) => sum + count, 0) === unconstrained.length) {
        unconstrained.forEach(cell => deductions.set(cell.index, state.mineDefinitions[occupiedTypes[0]].id));
      }
    }
  }

  let progress = false;
  deductions.forEach((value, index) => {
    if (value === "safe") {
      const before = revealed.size;
      revealSimulated(index);
      progress ||= revealed.size > before;
    } else if (!knownMines.has(index)) {
      identifyMine(index, value);
      progress = true;
    }
  });
  return progress;
}

function deduceFromConstraintDifferences(constraints, remainingByType, revealed, knownMines, revealSimulated, identifyMine) {
  const ordered = constraints
    .map(constraint => ({ ...constraint, variableSet: new Set(constraint.variables) }))
    .sort((left, right) => left.variables.length - right.variables.length);
  let comparisons = 0;

  for (let smallerIndex = 0; smallerIndex < ordered.length; smallerIndex += 1) {
    const smaller = ordered[smallerIndex];
    for (let largerIndex = smallerIndex + 1; largerIndex < ordered.length; largerIndex += 1) {
      const larger = ordered[largerIndex];
      comparisons += 1;
      if (comparisons > 12000) return false;
      if (smaller.variables.length === larger.variables.length) continue;
      if (!smaller.variables.every(variable => larger.variableSet.has(variable))) continue;

      const differenceVariables = larger.variables.filter(variable => !smaller.variableSet.has(variable));
      const differenceTarget = subtractRationals(larger.target, smaller.target);
      const possibleValues = enumerateLocalPossibilities(differenceVariables.length, differenceTarget, remainingByType, 50000);
      if (!possibleValues || possibleValues.size !== 1) continue;

      const onlyValue = possibleValues.values().next().value;
      let progress = false;
      differenceVariables.forEach(index => {
        if (revealed.has(index) || knownMines.has(index)) return;
        if (onlyValue === "safe") revealSimulated(index);
        else identifyMine(index, onlyValue);
        progress = true;
      });
      if (progress) return true;
    }
  }
  return false;
}

function enumerateFrontierComponent(variables, constraints, remaining) {
  const typeIds = state.mineDefinitions.map(type => type.id);
  const typeIndexes = new Map(typeIds.map((typeId, index) => [typeId, index]));
  const typeWeights = new Map(state.mineDefinitions.map(type => [type.id, type.weight]));
  const availableTypes = typeIds.filter((typeId, index) => !state.solverKnowsCounts || remaining[index] > 0);
  const zero = normalizeRational(0n, 1n);
  const optionWeights = [zero, ...availableTypes.map(typeId => typeWeights.get(typeId))];
  const minimumWeight = optionWeights.reduce((minimum, value) => compareRationals(value, minimum) < 0 ? value : minimum, zero);
  const maximumWeight = optionWeights.reduce((maximum, value) => compareRationals(value, maximum) > 0 ? value : maximum, zero);
  const runtimeConstraints = constraints.map(constraint => ({
    ...constraint,
    assignedSum: zero,
    unassigned: constraint.variables.length
  }));
  const constraintByVariable = new Map(variables.map(variable => [variable, []]));
  runtimeConstraints.forEach(constraint => constraint.variables.forEach(variable => constraintByVariable.get(variable).push(constraint)));
  const ordered = [...variables].sort((left, right) => {
    const degreeDifference = constraintByVariable.get(right).length - constraintByVariable.get(left).length;
    if (degreeDifference !== 0) return degreeDifference;
    const leftSmallest = Math.min(...constraintByVariable.get(left).map(constraint => constraint.variables.length));
    const rightSmallest = Math.min(...constraintByVariable.get(right).map(constraint => constraint.variables.length));
    return leftSmallest - rightSmallest;
  });
  const assignment = new Map();
  const usedCounts = state.mineDefinitions.map(() => 0);
  const groupsByCounts = new Map();
  let operations = 0;
  let solutions = 0;
  let exceeded = false;

  function constraintStillPossible(constraint) {
    if (constraint.unassigned === 0) return rationalsEqual(constraint.assignedSum, constraint.target);
    const minimum = addRationals(constraint.assignedSum, multiplyRational(minimumWeight, constraint.unassigned));
    const maximum = addRationals(constraint.assignedSum, multiplyRational(maximumWeight, constraint.unassigned));
    return compareRationals(constraint.target, minimum) >= 0 && compareRationals(constraint.target, maximum) <= 0;
  }

  function assign(variable, value) {
    assignment.set(variable, value);
    const weight = value === "safe" ? null : typeWeights.get(value);
    const affected = constraintByVariable.get(variable);
    for (const constraint of affected) {
      constraint.unassigned -= 1;
      if (weight) constraint.assignedSum = addRationals(constraint.assignedSum, weight);
    }
    return affected.every(constraintStillPossible);
  }

  function unassign(variable, value) {
    const weight = value === "safe" ? null : typeWeights.get(value);
    for (const constraint of constraintByVariable.get(variable)) {
      constraint.unassigned += 1;
      if (weight) constraint.assignedSum = subtractRationals(constraint.assignedSum, weight);
    }
    assignment.delete(variable);
  }

  function recordSolution() {
    solutions += 1;
    const key = usedCounts.join(",");
    if (!groupsByCounts.has(key)) {
      groupsByCounts.set(key, {
        counts: [...usedCounts],
        values: new Map(variables.map(variable => [variable, new Set()]))
      });
    }
    const group = groupsByCounts.get(key);
    variables.forEach(variable => group.values.get(variable).add(assignment.get(variable)));
  }

  function search(position) {
    operations += 1;
    if (operations > 400000 || solutions > 60000) { exceeded = true; return; }
    if (position === ordered.length) { recordSolution(); return; }
    const variable = ordered[position];
    if (assign(variable, "safe")) search(position + 1);
    unassign(variable, "safe");
    for (const typeId of availableTypes) {
      const typeIndex = typeIndexes.get(typeId);
      if (state.solverKnowsCounts && usedCounts[typeIndex] >= remaining[typeIndex]) continue;
      usedCounts[typeIndex] += 1;
      if (assign(variable, typeId)) search(position + 1);
      unassign(variable, typeId);
      usedCounts[typeIndex] -= 1;
      if (exceeded) break;
    }
  }
  search(0);
  return exceeded ? null : [...groupsByCounts.values()];
}

function shuffle(array) {
  for (let index = array.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [array[index], array[other]] = [array[other], array[index]];
  }
  return array;
}

function getCellsAtOffsets(cell, offsets) {
  return offsets.flatMap(([rowOffset, columnOffset]) => {
    const row = cell.row + rowOffset;
    const column = cell.column + columnOffset;
    return row >= 0 && row < state.rows && column >= 0 && column < state.columns
      ? [state.cells[row * state.columns + column]]
      : [];
  });
}

function buildVisibleCellCache() {
  state.visibleCellCache = state.cells.map(cell => getCellsAtOffsets(cell, state.visionOffsets));
}

function getVisibleCells(index) {
  return state.visibleCellCache[index];
}

function openCell(index) {
  if (isActiveNetworkGame()) {
    if (networkSession.room.status === "awaiting_first_move") {
      void sendNetworkAction("first_move", { index });
    } else if (networkSession.room.status === "playing" && !state.ended) {
      void sendNetworkAction("open", { index });
    }
    return;
  }
  if (state.ended) return;
  const cell = state.cells[index];
  if (cell.flagTypeId || cell.revealed) return;
  if (!state.started) placeMines(index);

  if (cell.mine) {
    cell.revealed = true;
    cell.element.classList.add("revealed", "mine", "exploded");
    cell.element.textContent = formatNumber(cell.weight);
    cell.element.setAttribute("aria-label", `Мина весом ${formatNumber(cell.weight)}`);
    finishGame(false);
    return;
  }
  revealSafeArea(index);
  checkWin();
  if (!state.ended) updateScannerControls();
}

function scannerChargesLeft() {
  return state.scannerChargeLimit - state.scannedCells.size;
}

function scanCell(index) {
  const cell = state.cells[index];
  if (!state.scannerOffsets.length || !state.started || state.ended || !scannerChargesLeft()) return;
  if (!cell?.revealed || cell.mine || state.scannedCells.has(index)) return;
  state.scannedCells.add(index);
  scannerArmed = false;
  renderScannerResult(cell);
  updateScannerControls();
}

function renderScannerResult(cell) {
  const mines = getCellsAtOffsets(cell, state.scannerOffsets).filter(neighbor => neighbor.mine);
  const value = formatNumber(sumMineWeights(mines));
  const description = `Замер сканера: ${value}`;
  const reading = document.createElement("span");
  reading.className = "scanner-reading";
  reading.textContent = `◎ ${value}`;
  reading.title = description;
  reading.setAttribute("aria-hidden", "true");
  cell.element.classList.remove("scan-suggestion");
  cell.element.classList.add("has-scan");
  cell.element.setAttribute("aria-description", description);
  cell.element.append(reading);
}

function renderScannerMask(offsets) {
  elements.scannerMaskDetails.open = false;
  const preview = elements.scannerMaskPreview;
  preview.replaceChildren();
  if (!offsets.length) {
    preview.removeAttribute("aria-label");
    return;
  }

  const selected = new Set(offsets.map(([row, column]) => offsetKey(row, column)));
  const fragment = document.createDocumentFragment();
  for (let row = -MASK_RADIUS; row <= MASK_RADIUS; row += 1) {
    for (let column = -MASK_RADIUS; column <= MASK_RADIUS; column += 1) {
      const cell = document.createElement("span");
      cell.className = "scanner-mask-cell";
      cell.classList.toggle("selected", selected.has(offsetKey(row, column)));
      if (row === 0 && column === 0) {
        cell.classList.add("center");
        cell.textContent = "●";
      }
      fragment.append(cell);
    }
  }
  preview.setAttribute("aria-label", `Смещения сканера (строка, столбец): ${offsets.map(([row, column]) => `(${row}, ${column})`).join(", ")}`);
  preview.append(fragment);
}

function updateScannerControls() {
  const enabled = state.scannerOffsets.length > 0 && state.scannerChargeLimit > 0;
  elements.scannerControls.hidden = !enabled;
  elements.board.classList.toggle("scan-armed", scannerArmed);
  if (!enabled) return;
  const charges = scannerChargesLeft();
  elements.scanButton.disabled = state.ended || !charges || state.revealed === state.scannedCells.size;
  elements.scanButton.setAttribute("aria-pressed", String(scannerArmed));
  elements.scannerCharges.textContent = String(charges);
  if (scannerArmed) {
    elements.scannerHelp.textContent = "Выберите открытую клетку без замера или нажмите кнопку сканера ещё раз для отмены.";
  } else if (state.scannerChallenge && !state.ended && charges === 0) {
    elements.scannerHelp.textContent = "Заряды закончились. Можно продолжить или начать испытание заново.";
  } else {
    elements.scannerHelp.textContent = state.quickPlay || state.scannerChallenge
      ? "Сканер суммирует веса четырёх соседей по кресту."
      : "Сканер суммирует веса по выбранной маске.";
  }
}

function revealSafeArea(startIndex) {
  const queue = [startIndex];
  const queued = new Set(queue);
  while (queue.length) {
    const index = queue.shift();
    const cell = state.cells[index];
    if (cell.revealed || cell.flagTypeId || cell.mine) continue;
    revealSafeCell(cell);
    if (cell.visibleMines === 0) {
      getVisibleCells(index).forEach(neighbor => {
        if (!neighbor.mine && !neighbor.flagTypeId && !neighbor.revealed && !queued.has(neighbor.index)) {
          queued.add(neighbor.index);
          queue.push(neighbor.index);
        }
      });
    }
  }
}

function revealSafeCell(cell) {
  cell.revealed = true;
  state.revealed += 1;
  cell.element.classList.add("revealed");
  if (cell.visibleMines === 0) {
    cell.element.classList.add("empty");
    cell.element.setAttribute("aria-label", "Пустая открытая клетка");
  } else {
    const value = formatNumber(cell.sum);
    cell.element.textContent = value;
    cell.element.dataset.sign = isZero(cell.sum) ? "zero" : (cell.sum.numerator > 0n ? "positive" : "negative");
    cell.element.setAttribute("aria-label", `Сумма соседних мин: ${value}`);
  }
}

function isZero(value) {
  return value.numerator === 0n;
}

function formatNumber(value) {
  if (value.denominator === 1n) return value.numerator.toString();
  return `${value.numerator}/${value.denominator}`;
}

function toggleFlag(index) {
  if (isActiveNetworkGame()) {
    if (networkSession.room.status === "playing" && !state.ended) {
      void sendNetworkAction("toggle_flag", { index, flagTypeId: state.selectedFlagId });
    }
    return;
  }
  if (state.ended) return;
  const cell = state.cells[index];
  if (cell.revealed) return;
  if (cell.flagTypeId) {
    cell.flagTypeId = null;
    state.flags -= 1;
  } else {
    cell.flagTypeId = state.selectedFlagId;
    state.flags += 1;
  }
  renderCellFlag(cell);
  renderDebugCell(cell);
  updateStats();
  checkWin();
}

function getFlagDefinition(flagId) {
  return state.flagDefinitions.find(flag => flag.id === flagId);
}

function renderCellFlag(cell) {
  const flag = getFlagDefinition(cell.flagTypeId);
  cell.element.classList.toggle("flagged", Boolean(flag));
  if (flag) {
    cell.element.style.setProperty("--flag-color", flag.color);
    cell.element.textContent = "⚑";
    cell.element.setAttribute("aria-label", `Клетка с флагом «${flag.name}»`);
  } else {
    cell.element.style.removeProperty("--flag-color");
    cell.element.textContent = "";
    cell.element.setAttribute("aria-label", `Строка ${cell.row + 1}, столбец ${cell.column + 1}: закрыто`);
  }
}

function renderFlagLegend() {
  elements.flagLegend.replaceChildren();
  state.flagDefinitions.forEach(flag => {
    const compatibleMines = state.mineDefinitions
      .filter(mine => flag.mineTypeIds.includes(mine.id))
      .map(mine => formatNumber(mine.weight));
    const button = document.createElement("button");
    button.type = "button";
    button.className = "flag-choice";
    button.dataset.flagId = flag.id;
    button.style.setProperty("--flag-color", flag.color);
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", String(flag.id === state.selectedFlagId));
    button.setAttribute("aria-label", `${flag.name}. Подходит для мин: ${compatibleMines.join(", ")}`);
    button.innerHTML = `
      <span class="flag-symbol" aria-hidden="true">⚑</span>
      <span class="flag-choice-copy">
        <strong></strong>
        <small></small>
      </span>`;
    button.querySelector("strong").textContent = flag.name;
    button.querySelector("small").textContent = `Мины: ${compatibleMines.join(", ")}`;
    button.addEventListener("click", () => selectFlag(flag.id));
    elements.flagLegend.append(button);
  });
  updateSelectedFlag();
}

function selectFlag(flagId) {
  state.selectedFlagId = flagId;
  updateSelectedFlag();
}

function updateSelectedFlag() {
  [...elements.flagLegend.querySelectorAll(".flag-choice")].forEach(button => {
    const selected = button.dataset.flagId === state.selectedFlagId;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-selected", String(selected));
  });
}

function checkWin() {
  if (!state.started || state.ended) return;
  const allSafeCellsRevealed = state.revealed === state.cells.length - state.totalMines;
  const allMinesCorrectlyFlagged = state.cells
    .filter(cell => cell.mine)
    .every(cell => {
      const flag = getFlagDefinition(cell.flagTypeId);
      return flag && flag.mineTypeIds.includes(cell.mineTypeId);
    });
  if (allSafeCellsRevealed && allMinesCorrectlyFlagged) finishGame(true);
}

function finishGame(won) {
  state.ended = true;
  stopTimer();
  scannerArmed = false;
  updateScannerControls();
  const challenge = state.scannerChallenge;
  const hasNextLevel = challenge && challenge.levelIndex + 1 < SCANNER_CHALLENGES.length;
  elements.playAgainButton.hidden = Boolean(challenge);
  elements.challengeNextLevelButton.hidden = !(won && hasNextLevel);
  elements.gameMessage.className = `game-message visible ${won ? "win" : "loss"}`;
  if (won) {
    elements.gameMessage.textContent = `Поле обезврежено за ${formatTime(state.seconds)}. Отличная работа!`;
  } else {
    elements.gameMessage.textContent = state.scannerChallenge
      ? "Вы задели мину. Попробуйте ещё раз."
      : "Вы задели мину. Все мины и их веса теперь открыты.";
  }

  if (won || !state.scannerChallenge) {
    state.cells.forEach(cell => {
      if (!cell.mine) return;
      cell.element.classList.remove("flagged", "debug-mine");
      cell.element.style.removeProperty("--flag-color");
      cell.element.classList.add("revealed", "mine");
      cell.element.textContent = formatNumber(cell.weight);
      cell.element.setAttribute("aria-label", `Мина весом ${formatNumber(cell.weight)}`);
    });
  }
  if (won && hasNextLevel) elements.challengeNextLevelButton.focus();
  else (challenge ? elements.challengeRetryButton : elements.playAgainButton).focus();
}

function toggleDebug() {
  if (isActiveNetworkGame() || state.scannerChallenge) return;
  state.debug = !state.debug;
  elements.debugButton.setAttribute("aria-pressed", String(state.debug));
  elements.debugButton.innerHTML = state.debug
    ? '<span class="eye-icon" aria-hidden="true">◉</span> Скрыть мины'
    : '<span class="eye-icon" aria-hidden="true">◉</span> Показать мины';
  renderDebugState();
}

function renderDebugState() {
  state.cells.forEach(renderDebugCell);
}

function renderDebugCell(cell) {
  const shouldShow = state.debug && state.started && cell.mine && !cell.revealed && !state.ended;
  cell.element.classList.toggle("debug-mine", shouldShow);
  if (shouldShow) {
    cell.element.textContent = formatNumber(cell.weight);
    cell.element.setAttribute("aria-label", `Debug: мина весом ${formatNumber(cell.weight)}`);
  } else if (!cell.revealed) {
    renderCellFlag(cell);
  }
}

function updateStats() {
  elements.mineStat.textContent = String(state.totalMines);
  elements.flagStat.textContent = String(state.flags);
  elements.timeStat.textContent = formatTime(state.seconds);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

function startTimer() {
  stopTimer();
  state.timerId = window.setInterval(() => {
    state.seconds += 1;
    updateStats();
  }, 1000);
}

function stopTimer() {
  if (state.timerId !== null) window.clearInterval(state.timerId);
  state.timerId = null;
}

function returnToSetup() {
  stopTimer();
  scannerArmed = false;
  elements.playAgainButton.hidden = true;
  elements.quickPlayHint.hidden = true;
  setVisibleMainPanel(elements.setupPanel);
  elements.setupPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function settingsPayloadFromForm() {
  const settings = validateSettings();
  if (settings.error) throw new Error(settings.error);
  return serializeSettings(settings);
}

function serializeSettings(settings) {
  return {
    rows: settings.rows,
    columns: settings.columns,
    logicMode: settings.logicMode,
    logicAttempts: settings.logicAttempts,
    solverKnowsCounts: settings.solverKnowsCounts,
    visionOffsets: settings.visionOffsets.map(offset => [...offset]),
    ...(settings.scannerOffsets.length ? { scannerOffsets: settings.scannerOffsets.map(offset => [...offset]) } : {}),
    ...(settings.scannerChargeLimit !== DEFAULT_SCANNER_CHARGES ? { scannerChargeLimit: settings.scannerChargeLimit } : {}),
    mines: settings.mineDefinitions.map(type => ({ id: type.id, weight: formatNumber(type.weight), count: type.count })),
    flags: settings.flagDefinitions.map(flag => ({ ...flag, mineTypeIds: [...flag.mineTypeIds] }))
  };
}

function downloadJson(payload, fileName) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function saveSettings() {
  try {
    downloadJson({ kind: "weighted-minesweeper-settings", version: 1, settings: settingsPayloadFromForm() }, "weighted-minesweeper-settings.json");
    showSetupNotice("Настройки сохранены в JSON.");
  } catch (error) {
    showSetupError(error.message);
  }
}

function saveWorld() {
  if (isActiveNetworkGame() || state.scannerChallenge) return;
  const payload = {
    kind: "weighted-minesweeper-world",
    version: 1,
    settings: serializeSettings(state),
    game: {
      started: state.started,
      ended: state.ended,
      seconds: state.seconds,
      selectedFlagId: state.selectedFlagId,
      scannedCells: [...state.scannedCells],
      cells: state.cells.map(cell => ({
        mine: cell.mine,
        mineTypeId: cell.mineTypeId,
        weight: cell.weight ? formatNumber(cell.weight) : null,
        revealed: cell.revealed,
        flagTypeId: cell.flagTypeId
      }))
    }
  };
  downloadJson(payload, "weighted-minesweeper-world.json");
  elements.gameMessage.className = "game-message visible info";
  elements.gameMessage.textContent = "Мир сохранён в JSON.";
}

function showSetupNotice(message) {
  elements.setupError.classList.add("success");
  elements.setupError.textContent = message;
}

function assertLoadedSettings(settings) {
  if (!settings || !Number.isInteger(settings.rows) || !Number.isInteger(settings.columns)) throw new Error("В файле отсутствует корректный размер поля.");
  if (!Array.isArray(settings.mines) || settings.mines.length === 0) throw new Error("В файле отсутствуют типы мин.");
  if (!Array.isArray(settings.flags) || settings.flags.length === 0) throw new Error("В файле отсутствуют типы флагов.");
}

function readLoadedMask(offsets, errorMessage) {
  if (!Array.isArray(offsets)) throw new Error(errorMessage);
  const validOffsets = offsets
    .filter(offset => Array.isArray(offset) && offset.length === 2)
    .map(offset => [Number(offset[0]), Number(offset[1])])
    .filter(([row, column]) => Number.isInteger(row) && Number.isInteger(column) && Math.abs(row) <= MASK_RADIUS && Math.abs(column) <= MASK_RADIUS && (row !== 0 || column !== 0));
  const uniqueOffsets = new Set(validOffsets.map(([row, column]) => offsetKey(row, column)));
  if (validOffsets.length !== offsets.length || uniqueOffsets.size !== validOffsets.length) throw new Error(errorMessage);
  return validOffsets;
}

function applyLoadedSettings(settings) {
  assertLoadedSettings(settings);
  const loadedVision = Array.isArray(settings.visionOffsets) ? settings.visionOffsets : DEFAULT_VISION_OFFSETS;
  const visionOffsets = readLoadedMask(loadedVision, "В файле повреждено поле зрения клеток.");
  if (networkSession.mode !== "network") {
    const scannerOffsets = readLoadedMask(settings.scannerOffsets ?? [], "В файле повреждена маска сканера.");
    const scannerChargeLimit = settings.scannerChargeLimit ?? DEFAULT_SCANNER_CHARGES;
    if (!isValidScannerChargeLimit(scannerChargeLimit)) throw new Error("Укажите целое неотрицательное число зарядов сканера.");
    setMaskOffsets(elements.scannerGrid, scannerOffsets);
    elements.scannerChargeInput.value = scannerChargeLimit;
  }
  elements.rowsInput.value = settings.rows;
  elements.columnsInput.value = settings.columns;
  elements.logicModeInput.checked = Boolean(settings.logicMode);
  elements.logicAttemptsInput.value = settings.logicAttempts ?? 60;
  elements.solverCountsInput.checked = settings.solverKnowsCounts !== false;
  setVisionOffsets(visionOffsets);
  elements.mineTypes.replaceChildren();
  elements.flagTypes.replaceChildren();
  const mineIdMap = new Map();
  settings.mines.forEach((mine, index) => {
    if (!parseWeight(String(mine.weight)) || !Number.isInteger(Number(mine.count)) || Number(mine.count) < 1) throw new Error(`Некорректный тип мины ${index + 1}.`);
    const row = addMineType(String(mine.weight), Number(mine.count));
    mineIdMap.set(String(mine.id ?? index), row.dataset.mineTypeId);
  });
  const flagIdMap = new Map();
  settings.flags.forEach((flag, index) => {
    const card = addFlagType(String(flag.name || `Флаг ${index + 1}`), String(flag.color || "#c8f44c"));
    flagIdMap.set(String(flag.id ?? index), card.dataset.flagTypeId);
    const allowed = new Set((flag.mineTypeIds || []).map(id => mineIdMap.get(String(id))).filter(Boolean));
    card.querySelectorAll(".flag-match-options input").forEach(input => { input.checked = allowed.has(input.value); });
  });
  syncLogicAttemptsState();
  updateSummary();
  const validation = validateSettings();
  if (validation.error) throw new Error(validation.error);
  return { mineIdMap, flagIdMap };
}

async function readJsonFile(file) {
  if (!file) throw new Error("Файл не выбран.");
  try {
    return JSON.parse(await file.text());
  } catch {
    throw new Error("Не удалось прочитать JSON-файл.");
  }
}

async function loadSettingsFile(file) {
  const payload = await readJsonFile(file);
  if (payload.kind !== "weighted-minesweeper-settings" || payload.version !== 1) throw new Error("Это не файл настроек поддерживаемой версии.");
  applyLoadedSettings(payload.settings);
  showSetupNotice("Настройки загружены.");
}

async function loadWorldFile(file) {
  const payload = await readJsonFile(file);
  if (payload.kind !== "weighted-minesweeper-world" || payload.version !== 1 || !payload.game) throw new Error("Это не файл мира поддерживаемой версии.");
  const maps = applyLoadedSettings(payload.settings);
  beginGame();
  const saved = payload.game;
  if (!Array.isArray(saved.cells) || saved.cells.length !== state.cells.length) throw new Error("Размер сохранённого мира не совпадает с настройками.");
  const scannedCells = saved.scannedCells ?? [];
  if (!Array.isArray(scannedCells) || scannedCells.length > state.scannerChargeLimit || new Set(scannedCells).size !== scannedCells.length
    || (scannedCells.length > 0 && (!saved.started || !state.scannerOffsets.length))
    || scannedCells.some(index => !Number.isInteger(index) || !saved.cells[index]?.revealed || saved.cells[index].mine)) {
    throw new Error("В файле повреждены замеры сканера.");
  }
  if (saved.started) {
    const layout = saved.cells.flatMap((cell, index) => cell.mine ? [{
      index,
      typeId: maps.mineIdMap.get(String(cell.mineTypeId)),
      weight: parseWeight(String(cell.weight))
    }] : []);
    if (layout.length !== state.totalMines || layout.some(mine => !mine.typeId || !mine.weight)) throw new Error("В сохранённом мире повреждены данные мин.");
    applyMineLayout(layout);
    state.started = true;
  }
  state.seconds = Number.isInteger(saved.seconds) && saved.seconds >= 0 ? saved.seconds : 0;
  state.ended = Boolean(saved.ended);
  elements.playAgainButton.hidden = !state.ended;
  state.revealed = 0;
  state.flags = 0;
  state.selectedFlagId = maps.flagIdMap.get(String(saved.selectedFlagId)) || state.flagDefinitions[0].id;
  saved.cells.forEach((savedCell, index) => {
    const cell = state.cells[index];
    cell.flagTypeId = savedCell.flagTypeId ? maps.flagIdMap.get(String(savedCell.flagTypeId)) || null : null;
    if (cell.flagTypeId) state.flags += 1;
    if (savedCell.revealed && cell.mine) {
      cell.revealed = true;
      cell.element.classList.add("revealed", "mine");
      cell.element.textContent = formatNumber(cell.weight);
    } else if (savedCell.revealed) {
      revealSafeCell(cell);
    } else {
      renderCellFlag(cell);
    }
  });
  scannedCells.forEach(index => {
    state.scannedCells.add(index);
    renderScannerResult(state.cells[index]);
  });
  updateScannerControls();
  renderFlagLegend();
  updateStats();
  stopTimer();
  if (state.started && !state.ended) startTimer();
  elements.gameMessage.className = "game-message visible info";
  elements.gameMessage.textContent = "Сохранённый мир загружен.";
}

function syncLogicAttemptsState() {
  elements.logicAttemptsInput.disabled = !elements.logicModeInput.checked;
  elements.solverCountsInput.disabled = !elements.logicModeInput.checked;
}

function setVisibleMainPanel(panel) {
  [elements.modePanel, elements.scannerLevelsPanel, elements.networkPanel, elements.setupPanel, elements.gamePanel].forEach(item => {
    item.classList.toggle("is-hidden", item !== panel);
  });
}

function setNetworkSettingsReadOnly(readOnly) {
  elements.setupPanel.classList.toggle("read-only-settings", readOnly);
  elements.setupPanel.querySelectorAll("input, button:not([data-main-menu])").forEach(control => {
    control.disabled = readOnly;
  });
  elements.scannerSettings.classList.toggle("is-hidden", networkSession.mode === "network");
  if (!readOnly) {
    elements.setupPanel.querySelectorAll(".vision-cell.center").forEach(cell => { cell.disabled = true; });
    syncLogicAttemptsState();
  }
}

function setScannerChallengeControls(challenge) {
  const active = Boolean(challenge);
  elements.scannerChallengeHint.hidden = !active;
  elements.challengeRetryButton.classList.toggle("is-hidden", !active);
  elements.challengeVariantButton.classList.toggle("is-hidden", !active);
  elements.challengeLevelsButton.classList.toggle("is-hidden", !active);
  elements.saveWorldButton.classList.toggle("is-hidden", active);
  elements.debugButton.classList.toggle("is-hidden", active);
  elements.newGameButton.classList.toggle("is-hidden", active);
  elements.newGameButton.textContent = "Изменить настройки";
  elements.gameBoardLabel.textContent = "Поле";
  if (challenge) {
    const level = SCANNER_CHALLENGES[challenge.levelIndex];
    elements.gameBoardLabel.textContent = `Variant ${challenge.variantIndex + 1} of ${level.variants.length}`;
    elements.scannerChallengeHintText.textContent = level.hint;
    elements.scannerChallengeMineCounts.textContent = formatSignedMineCounts(state.mineDefinitions);
  }
}

function restoreLocalControls() {
  setNetworkSettingsReadOnly(false);
  elements.startButton.textContent = "Создать поле →";
  setScannerChallengeControls(null);
  elements.playAgainButton.hidden = true;
  elements.challengeNextLevelButton.hidden = true;
  elements.debugButton.disabled = false;
  elements.saveWorldButton.disabled = false;
  elements.loadWorldButton.disabled = false;
  elements.tutorialButton.disabled = false;
  elements.networkRoomBar.classList.add("is-hidden");
  elements.networkGameBar.classList.add("is-hidden");
  elements.networkMarkerHelp.classList.add("is-hidden");
}

function showModeSelection() {
  stopTimer();
  scannerArmed = false;
  hideTutorialOverlay();
  const { clientId } = networkSession;
  clearNetworkSession();
  elements.createRoomButton.disabled = false;
  elements.joinRoomButton.disabled = false;
  restoreLocalControls();
  setVisibleMainPanel(elements.modePanel);
  elements.modeTitle.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (clientId) releaseNetworkClient(clientId);
}

function startSinglePlayerMode() {
  networkSession.mode = "single";
  restoreLocalControls();
  returnToSetup();
}

function showNetworkMenu() {
  networkSession.mode = "network";
  elements.networkForms.classList.remove("is-hidden");
  elements.networkWaiting.classList.add("is-hidden");
  elements.networkError.textContent = "";
  setVisibleMainPanel(elements.networkPanel);
  elements.networkPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function networkRequest(path, payload) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Сервер не ответил.");
  return result;
}

function renderNetworkPlayers(container, players) {
  container.replaceChildren();
  players.forEach(player => {
    const badge = document.createElement("span");
    badge.className = "network-player";
    badge.style.setProperty("--player-color", player.color);
    badge.textContent = player.id === networkSession.playerId ? `${player.name} · вы` : player.name;
    container.append(badge);
  });
}

function appendRoomSettingLine(container, label, value) {
  const row = document.createElement("div");
  row.className = "room-setting-line";
  const heading = document.createElement("strong");
  heading.textContent = label;
  const content = document.createElement("span");
  content.textContent = value;
  row.append(heading, content);
  container.append(row);
}

function renderRoomSettingsPreview(container, settings, hasPassword = false) {
  container.replaceChildren();
  if (!settings) {
    container.textContent = "Ожидаем корректные настройки хозяина…";
    return;
  }
  const mineWeights = new Map(settings.mines.map(mine => [mine.id, String(mine.weight)]));
  appendRoomSettingLine(container, "Поле", `${settings.columns} × ${settings.rows}`);
  appendRoomSettingLine(container, "Доступ", hasPassword ? "Комната защищена паролем" : "Без пароля");
  appendRoomSettingLine(container, "Генерация", settings.logicMode
    ? `Без угадывания, до ${settings.logicAttempts} попыток${settings.solverKnowsCounts ? ", с количеством мин" : ""}`
    : "Обычная случайная");
  const standardVision = isDefaultVision(settings.visionOffsets);
  const visionDetails = standardVision
    ? "стандартные 8 соседей"
    : settings.visionOffsets.map(([row, column]) => `(${row}; ${column})`).join(", ") || "пустая маска";
  appendRoomSettingLine(container, "Поле зрения", visionDetails);
  appendRoomSettingLine(container, "Мины", settings.mines.map(mine => `${mine.weight} × ${mine.count}`).join("; "));
  appendRoomSettingLine(container, "Флаги", settings.flags.map(flag => {
    const weights = flag.mineTypeIds.map(id => mineWeights.get(id)).filter(Boolean).join(", ");
    return `${flag.name} ${flag.color} → ${weights}`;
  }).join("; "));
}

function scheduleHostSettingsSync() {
  if (networkSession.mode !== "network" || !networkSession.isHost || !networkSession.room || networkSession.room.status !== "waiting") return;
  if (hostSettingsSyncTimer !== null) window.clearTimeout(hostSettingsSyncTimer);
  hostSettingsSyncTimer = window.setTimeout(syncHostSettingsNow, 250);
}

async function syncHostSettingsNow() {
  hostSettingsSyncTimer = null;
  if (networkSession.mode !== "network" || !networkSession.isHost || !networkSession.room || networkSession.room.status !== "waiting") return;
  const settings = validateSettings();
  if (settings.error) return;
  try {
    await networkRequest("/api/action", {
      clientId: networkSession.clientId,
      type: "update_settings",
      settings: settingsPayloadFromForm()
    });
  } catch (error) {
    elements.networkError.textContent = error.message;
  }
}

function connectRoomEvents() {
  if (networkSession.events) networkSession.events.close();
  const events = new EventSource(`/api/events?clientId=${encodeURIComponent(networkSession.clientId)}`);
  networkSession.events = events;
  events.addEventListener("room", event => {
    if (networkSession.events !== events) return;
    try { handleNetworkRoomState(JSON.parse(event.data)); }
    catch { elements.networkError.textContent = "Получены повреждённые данные комнаты."; }
  });
  events.onerror = () => {
    if (networkSession.events === events) elements.networkError.textContent = "Связь с сервером прервана. Выполняется переподключение…";
  };
  events.onopen = () => { elements.networkError.textContent = ""; };
}

async function enterNetworkRoom(path, payload) {
  if (window.location.protocol === "file:") {
    elements.networkError.textContent = "Для сетевой игры сначала запустите сервер командой node server.js и откройте его адрес в браузере.";
    return;
  }
  elements.networkError.textContent = "Подключение…";
  elements.createRoomButton.disabled = true;
  elements.joinRoomButton.disabled = true;
  const request = networkRequest(path, payload);
  networkSession.pendingEntry = request;
  try {
    const result = await request;
    if (networkSession.pendingEntry !== request) {
      releaseNetworkClient(result.clientId);
      return;
    }
    Object.assign(networkSession, {
      mode: "network",
      clientId: result.clientId,
      playerId: result.playerId,
      roomCode: result.roomCode,
      isHost: result.isHost,
      boardSignature: null,
      settingsViewSignature: null,
      generatingFirstMoveKey: null
    });
    connectRoomEvents();
  } catch (error) {
    if (networkSession.pendingEntry === request) elements.networkError.textContent = error.message;
  } finally {
    if (networkSession.pendingEntry === request) {
      networkSession.pendingEntry = null;
      elements.createRoomButton.disabled = false;
      elements.joinRoomButton.disabled = false;
    }
  }
}

function createNetworkRoom() {
  const name = elements.hostNameInput.value.trim();
  if (!name) { elements.networkError.textContent = "Введите имя хозяина."; return; }
  void enterNetworkRoom("/api/create", { name, password: elements.hostPasswordInput.value });
}

function joinNetworkRoom() {
  const name = elements.guestNameInput.value.trim();
  const code = elements.roomCodeInput.value.trim().toUpperCase();
  if (!name || code.length !== 5) { elements.networkError.textContent = "Введите имя и пятизначный код комнаты."; return; }
  void enterNetworkRoom("/api/join", { name, code, password: elements.guestPasswordInput.value });
}

async function sendNetworkAction(type, payload = {}) {
  if (!networkSession.clientId) return;
  try {
    await networkRequest("/api/action", { clientId: networkSession.clientId, type, ...payload });
  } catch (error) {
    elements.networkError.textContent = error.message;
    elements.gameMessage.className = "game-message visible loss";
    elements.gameMessage.textContent = error.message;
  }
}

function clearNetworkSession() {
  if (networkSession.events) networkSession.events.close();
  if (hostSettingsSyncTimer !== null) window.clearTimeout(hostSettingsSyncTimer);
  hostSettingsSyncTimer = null;
  Object.assign(networkSession, {
    mode: null,
    pendingEntry: null,
    clientId: null,
    playerId: null,
    roomCode: null,
    isHost: false,
    room: null,
    events: null,
    boardSignature: null,
    settingsViewSignature: null,
    generatingFirstMoveKey: null
  });
}

function releaseNetworkClient(clientId) {
  void networkRequest("/api/action", { clientId, type: "leave" }).catch(() => {
    // The room may already be closed.
  });
}

function handleNetworkRoomState(room) {
  const wasHost = networkSession.isHost;
  networkSession.room = room;
  networkSession.roomCode = room.code;
  networkSession.isHost = room.hostId === networkSession.playerId;
  elements.hostRoomCode.textContent = room.code;
  elements.waitingRoomCode.textContent = room.code;
  elements.gameRoomCode.textContent = room.code;
  renderNetworkPlayers(elements.hostPlayers, room.players);
  renderNetworkPlayers(elements.waitingPlayers, room.players);
  renderNetworkPlayers(elements.gamePlayers, room.players);
  renderRoomSettingsPreview(elements.waitingSettingsPreview, room.settings, room.hasPassword);
  renderRoomSettingsPreview(elements.gameSettingsPreview, room.settings, room.hasPassword);

  if (room.status === "waiting") {
    stopTimer();
    networkSession.generatingFirstMoveKey = null;
    elements.networkMarkerHelp.classList.add("is-hidden");
    if (networkSession.isHost) {
      if (!wasHost && room.settings) {
        try { applyLoadedSettings(room.settings); }
        catch (error) { showSetupError(`Не удалось применить настройки прежнего хозяина: ${error.message}`); }
      }
      setVisibleMainPanel(elements.setupPanel);
      setNetworkSettingsReadOnly(false);
      elements.networkRoomBar.classList.remove("is-hidden");
      elements.networkGameBar.classList.add("is-hidden");
      elements.networkRoomHint.textContent = "Первый ход любого участника будет безопасным.";
      elements.startButton.textContent = "Запустить комнату →";
      elements.tutorialButton.disabled = true;
      elements.loadWorldButton.disabled = true;
      if (!room.settings) scheduleHostSettingsSync();
    } else if (room.settings) {
      const settingsSignature = JSON.stringify(room.settings);
      if (networkSession.settingsViewSignature !== settingsSignature) {
        try {
          applyLoadedSettings(room.settings);
          networkSession.settingsViewSignature = settingsSignature;
        } catch (error) {
          elements.networkError.textContent = `Не удалось показать настройки комнаты: ${error.message}`;
        }
      }
      setVisibleMainPanel(elements.setupPanel);
      elements.networkRoomBar.classList.remove("is-hidden");
      elements.networkGameBar.classList.add("is-hidden");
      elements.networkRoomHint.textContent = "Настройки хозяина показаны полностью. Изменять их может только хозяин комнаты.";
      elements.startButton.textContent = "Ожидание хозяина";
      setNetworkSettingsReadOnly(true);
    } else {
      setVisibleMainPanel(elements.networkPanel);
      elements.networkForms.classList.add("is-hidden");
      elements.networkWaiting.classList.remove("is-hidden");
      elements.waitingTitle.textContent = "Ожидание хозяина";
      elements.waitingText.textContent = "Хозяин настраивает поле. Игра откроется автоматически после запуска.";
    }
    return;
  }
  if (room.status === "playing" || room.status === "ended") renderNetworkGame(room);
  else renderNetworkStaging(room);
}

function initializeNetworkBoard(settings, game) {
  const definitions = settings.mines.map(mine => ({ id: mine.id, weight: parseWeight(String(mine.weight)), count: mine.count }));
  const flagDefinitions = settings.flags.map(flag => ({ ...flag, mineTypeIds: [...flag.mineTypeIds] }));
  const selectedStillExists = flagDefinitions.some(flag => flag.id === state.selectedFlagId);
  Object.assign(state, {
    rows: settings.rows,
    columns: settings.columns,
    mineDefinitions: definitions,
    flagDefinitions,
    selectedFlagId: selectedStillExists ? state.selectedFlagId : flagDefinitions[0].id,
    logicMode: settings.logicMode,
    logicAttempts: settings.logicAttempts,
    solverKnowsCounts: settings.solverKnowsCounts,
    visionOffsets: settings.visionOffsets.map(offset => [...offset]),
    scannerOffsets: [],
    scannerChargeLimit: DEFAULT_SCANNER_CHARGES,
    visibleCellCache: [],
    totalMines: game.totalMines,
    cells: [],
    started: true,
    ended: game.ended,
    quickPlay: false,
    scannerChallenge: null,
    debug: false,
    flags: 0,
    revealed: 0,
    seconds: game.seconds
  });
  createEmptyBoard();
  renderFlagLegend();
}

function resetNetworkCell(cell) {
  cell.mine = false;
  cell.mineTypeId = null;
  cell.weight = null;
  cell.sum = normalizeRational(0n, 1n);
  cell.visibleMines = 0;
  cell.revealed = false;
  cell.flagTypeId = null;
  cell.element.className = "cell";
  cell.element.textContent = "";
  cell.element.removeAttribute("data-sign");
  cell.element.style.removeProperty("--flag-color");
}

function renderNetworkStaging(room) {
  const totalMines = room.settings.mines.reduce((sum, mine) => sum + mine.count, 0);
  const signature = `staging:${JSON.stringify({ code: room.code, settings: room.settings })}`;
  if (networkSession.boardSignature !== signature || state.cells.length !== room.settings.rows * room.settings.columns) {
    initializeNetworkBoard(room.settings, { totalMines, ended: false, seconds: 0 });
    networkSession.boardSignature = signature;
  }

  stopTimer();
  state.started = true;
  state.ended = false;
  state.debug = false;
  state.flags = 0;
  state.revealed = 0;
  state.seconds = 0;
  state.cells.forEach(resetNetworkCell);
  setVisibleMainPanel(elements.gamePanel);
  elements.networkGameBar.classList.remove("is-hidden");
  elements.networkRoomBar.classList.add("is-hidden");
  elements.networkMarkerHelp.classList.add("is-hidden");
  elements.gameTitle.textContent = `${state.columns} × ${state.rows} · сеть`;
  elements.gameMessage.className = "game-message visible info";
  if (room.status === "awaiting_first_move") {
    elements.gameMessage.textContent = "Поле ещё не создано. Любой участник может открыть первую клетку — она будет безопасной.";
  } else {
    const pending = room.pendingFirstMove;
    const row = pending ? Math.floor(pending.index / state.columns) + 1 : "?";
    const column = pending ? pending.index % state.columns + 1 : "?";
    elements.gameMessage.textContent = `Хозяин создаёт поле с безопасным первым ходом: строка ${row}, столбец ${column}…`;
  }
  elements.debugButton.disabled = true;
  elements.saveWorldButton.disabled = true;
  elements.newGameButton.textContent = "Новая игра";
  elements.newGameButton.classList.toggle("is-hidden", !networkSession.isHost);
  updateStats();

  if (room.status === "generating" && networkSession.isHost && room.pendingFirstMove) {
    const generationKey = `${room.code}:${room.pendingFirstMove.index}`;
    if (networkSession.generatingFirstMoveKey !== generationKey) {
      networkSession.generatingFirstMoveKey = generationKey;
      window.setTimeout(() => generateNetworkLayout(room.pendingFirstMove.index), 0);
    }
  }
}

function renderNetworkGame(room) {
  const signature = `game:${JSON.stringify({ code: room.code, rows: room.settings.rows, columns: room.settings.columns, mines: room.settings.mines, flags: room.settings.flags, vision: room.settings.visionOffsets })}`;
  if (networkSession.boardSignature !== signature || state.cells.length !== room.game.cells.length) {
    initializeNetworkBoard(room.settings, room.game);
    networkSession.boardSignature = signature;
  }

  stopTimer();
  state.ended = room.game.ended;
  state.started = true;
  state.debug = false;
  state.flags = 0;
  state.revealed = 0;
  state.seconds = room.game.seconds;
  room.game.cells.forEach((publicCell, index) => {
    const cell = state.cells[index];
    resetNetworkCell(cell);
    cell.flagTypeId = publicCell.flagTypeId || null;
    if (cell.flagTypeId) state.flags += 1;
    if (publicCell.revealed && publicCell.mine) {
      cell.mine = true;
      cell.mineTypeId = publicCell.mineTypeId;
      cell.weight = parseWeight(String(publicCell.weight));
      cell.revealed = true;
      cell.element.classList.add("revealed", "mine");
      cell.element.textContent = formatNumber(cell.weight);
      cell.element.setAttribute("aria-label", `Мина весом ${formatNumber(cell.weight)}`);
    } else if (publicCell.revealed) {
      cell.sum = parseWeight(String(publicCell.sum));
      cell.visibleMines = publicCell.visibleMines;
      revealSafeCell(cell);
    } else {
      renderCellFlag(cell);
    }
  });
  const markerOrderByCell = new Map();
  (room.markers || []).forEach(marker => {
    const cell = state.cells[marker.index];
    if (!cell) return;
    const order = markerOrderByCell.get(marker.index) || 0;
    markerOrderByCell.set(marker.index, order + 1);
    const label = document.createElement("span");
    label.className = "cell-marker";
    label.textContent = marker.name;
    label.title = `Метка игрока ${marker.name}`;
    label.style.setProperty("--marker-color", marker.color);
    label.style.setProperty("--marker-order", order);
    cell.element.append(label);
  });

  setVisibleMainPanel(elements.gamePanel);
  elements.networkGameBar.classList.remove("is-hidden");
  elements.networkRoomBar.classList.add("is-hidden");
  elements.networkMarkerHelp.classList.remove("is-hidden");
  elements.gameTitle.textContent = `${state.columns} × ${state.rows} · сеть`;
  elements.gameMessage.className = `game-message visible ${room.game.ended ? (room.game.won ? "win" : "loss") : "info"}`;
  elements.gameMessage.textContent = room.game.message;
  elements.debugButton.disabled = true;
  elements.debugButton.setAttribute("aria-pressed", "false");
  elements.debugButton.innerHTML = '<span class="eye-icon" aria-hidden="true">◉</span> Мины скрыты';
  elements.saveWorldButton.disabled = true;
  elements.newGameButton.textContent = "Новая игра";
  elements.newGameButton.classList.toggle("is-hidden", !networkSession.isHost);
  updateStats();
  if (!state.ended) startTimer();
}

async function startNetworkGame() {
  if (!networkSession.isHost) return;
  const settings = validateSettings();
  if (settings.error) { showSetupError(settings.error); return; }
  await sendNetworkAction("prepare_game", { settings: settingsPayloadFromForm() });
}

async function generateNetworkLayout(safeIndex) {
  if (!networkSession.isHost || networkSession.room?.status !== "generating") return;
  placeMines(safeIndex);
  const generationMessage = elements.gameMessage.textContent || "Совместное поле создано.";
  const layout = state.cells.filter(cell => cell.mine).map(cell => ({ index: cell.index, typeId: cell.mineTypeId }));
  const settingsPayload = serializeSettings(state);
  stopTimer();
  elements.gameMessage.className = "game-message visible info";
  elements.gameMessage.textContent = "Передаём подготовленное поле серверу…";
  await sendNetworkAction("start_game", { settings: settingsPayload, layout, generationMessage, safeIndex });
}

function isActiveNetworkGame() {
  return networkSession.mode === "network" && networkSession.room && networkSession.room.status !== "waiting";
}

function placeNetworkMarker(index) {
  if (!isActiveNetworkGame() || networkSession.room.status !== "playing" || state.ended) return;
  void sendNetworkAction("set_marker", { index });
}

function resetNetworkGame() {
  if (!networkSession.isHost) return;
  void sendNetworkAction("reset_game");
}

const tutorialSteps = [
  {
    phase: "setup",
    progress: "Знакомство",
    title: "Хотите пройти обучение?",
    text: "Короткий тур покажет настройки, затем откроет небольшое подготовленное поле и разберёт суммы положительных, отрицательных и дробных весов."
  },
  {
    phase: "setup",
    target: ".dimensions",
    title: "Размер игрового поля",
    text: "Сначала задайте ширину и высоту. Первый открытый квадрат всегда будет безопасным, а мины расставятся только после этого хода."
  },
  {
    phase: "setup",
    target: ".logic-settings",
    title: "Генерация без угадывания",
    text: "Режим без угадывания проверяет поле встроенным решателем. Можно задать число попыток и разрешить решателю учитывать точное количество мин каждого веса."
  },
  {
    phase: "setup",
    target: ".vision-settings",
    title: "Поле зрения клетки",
    text: "Выделенные квадраты задают, какие позиции видит каждая клетка. Число складывает веса мин именно в этой маске; решатель работает и с нестандартной геометрией."
  },
  {
    phase: "setup",
    target: ".mine-config-header",
    title: "Типы и веса мин",
    text: "Для каждого типа задаются вес и количество. Вес может быть положительным, отрицательным, десятичным или обыкновенной дробью — например 1/3."
  },
  {
    phase: "setup",
    target: ".flag-config-header",
    title: "Несколько видов флагов",
    text: "Флагу можно выбрать цвет, название и подходящие типы мин. Для победы нужно открыть все безопасные клетки и отметить каждую мину любым совместимым флагом."
  },
  {
    phase: "game",
    target: ".board-scroller",
    title: "Подготовленное учебное поле",
    text: "На поле 5×5 находятся мины весом +1, −1 и +1/2. Пока идёт объяснение, их веса показаны прямо на закрытых клетках; в обычной игре они скрыты."
  },
  {
    phase: "game",
    target: '.cell[data-index="0"]',
    title: "Обычная положительная сумма",
    text: "Клетка A1 показывает 1: в восьми соседних позициях есть одна видимая мина весом +1, расположенная на B2."
  },
  {
    phase: "game",
    target: '.cell[data-index="2"]',
    title: "Ноль не всегда означает пустоту",
    text: "Клетка C1 видит две мины: +1 на B2 и −1 на D2. Их сумма равна 0. Поэтому здесь написан 0, хотя рядом действительно есть мины."
  },
  {
    phase: "game",
    target: '.cell[data-index="21"]',
    placement: "top",
    title: "Дробный результат",
    text: "Клетка B5 видит мину −1 на B4 и мину +1/2 на C5. Получается −1 + 1/2 = −1/2; дробь автоматически сокращается."
  },
  {
    phase: "game",
    target: ".flag-legend-section",
    placement: "top",
    title: "Выбор и установка флагов",
    text: "Под полем перечислены все флаги и совместимые веса. Нажмите на нужный вид в памятке, затем поставьте его правой кнопкой мыши. Повторный правый клик снимает флаг."
  },
  {
    phase: "game",
    target: ".game-help",
    placement: "top",
    title: "Теперь попробуйте сами",
    text: "После завершения тура учебные мины скроются. Открывайте безопасные клетки левой кнопкой, выбирайте подходящие флаги и обезвредьте всё поле."
  }
];

function prepareTutorialWorld() {
  stopTimer();
  const plus = { id: "tutorial-plus", weight: normalizeRational(1n, 1n), count: 2 };
  const minus = { id: "tutorial-minus", weight: normalizeRational(-1n, 1n), count: 2 };
  const half = { id: "tutorial-half", weight: normalizeRational(1n, 2n), count: 1 };
  const flagDefinitions = [
    { id: "tutorial-positive-flag", name: "Положительная", color: "#c8f44c", mineTypeIds: [plus.id, half.id] },
    { id: "tutorial-negative-flag", name: "Отрицательная", color: "#ff646f", mineTypeIds: [minus.id] },
    { id: "tutorial-universal-flag", name: "Универсальная", color: "#62b5ff", mineTypeIds: [plus.id, minus.id, half.id] }
  ];

  Object.assign(state, {
    rows: 5,
    columns: 5,
    mineDefinitions: [plus, minus, half],
    flagDefinitions,
    selectedFlagId: flagDefinitions[0].id,
    logicMode: false,
    logicAttempts: 1,
    solverKnowsCounts: true,
    visionOffsets: DEFAULT_VISION_OFFSETS.map(offset => [...offset]),
    scannerOffsets: [],
    scannerChargeLimit: DEFAULT_SCANNER_CHARGES,
    visibleCellCache: [],
    totalMines: 5,
    cells: [],
    started: true,
    ended: false,
    quickPlay: false,
    scannerChallenge: null,
    debug: true,
    flags: 0,
    revealed: 0,
    seconds: 0
  });

  elements.setupPanel.classList.add("is-hidden");
  elements.gamePanel.classList.remove("is-hidden");
  elements.gameTitle.textContent = "5 × 5 · обучение";
  elements.gameMessage.className = "game-message visible info";
  elements.gameMessage.textContent = "Учебный режим: веса мин временно показаны.";
  elements.debugButton.setAttribute("aria-pressed", "true");
  elements.debugButton.innerHTML = '<span class="eye-icon" aria-hidden="true">◉</span> Скрыть мины';
  createEmptyBoard();
  applyMineLayout([
    { index: 6, typeId: plus.id, weight: plus.weight },
    { index: 8, typeId: minus.id, weight: minus.weight },
    { index: 16, typeId: minus.id, weight: minus.weight },
    { index: 18, typeId: plus.id, weight: plus.weight },
    { index: 22, typeId: half.id, weight: half.weight }
  ]);
  [0, 2, 4, 10, 12, 14, 20, 21, 24].forEach(index => revealSafeCell(state.cells[index]));
  renderFlagLegend();
  renderDebugState();
  updateStats();
  tutorialHasWorld = true;
}

function setTutorialPhase(phase) {
  if (phase === "setup") {
    stopTimer();
    elements.gamePanel.classList.add("is-hidden");
    elements.setupPanel.classList.remove("is-hidden");
    return;
  }
  if (!tutorialHasWorld) prepareTutorialWorld();
  else {
    elements.setupPanel.classList.add("is-hidden");
    elements.gamePanel.classList.remove("is-hidden");
  }
}

function positionTutorialSpotlight() {
  if (elements.tutorialOverlay.hidden || !tutorialTarget) return;
  const rectangle = tutorialTarget.getBoundingClientRect();
  const padding = 8;
  elements.tutorialSpotlight.style.left = `${Math.max(6, rectangle.left - padding)}px`;
  elements.tutorialSpotlight.style.top = `${Math.max(6, rectangle.top - padding)}px`;
  elements.tutorialSpotlight.style.width = `${Math.max(0, Math.min(window.innerWidth - 12, rectangle.width + padding * 2))}px`;
  elements.tutorialSpotlight.style.height = `${Math.max(0, rectangle.height + padding * 2)}px`;
}

function showTutorialStep() {
  const step = tutorialSteps[tutorialIndex];
  setTutorialPhase(step.phase);
  elements.tutorialProgress.textContent = step.progress || `Шаг ${tutorialIndex} из ${tutorialSteps.length - 1}`;
  elements.tutorialTitle.textContent = step.title;
  elements.tutorialText.textContent = step.text;
  elements.tutorialBackButton.hidden = tutorialIndex === 0;
  elements.tutorialCloseButton.textContent = tutorialIndex === 0 ? "Не сейчас" : "Закрыть";
  elements.tutorialNextButton.textContent = tutorialIndex === tutorialSteps.length - 1
    ? "Завершить"
    : (tutorialIndex === 0 ? "Начать" : "Далее");
  elements.tutorialCard.classList.toggle("is-top", step.placement === "top");

  tutorialTarget = step.target ? document.querySelector(step.target) : null;
  elements.tutorialOverlay.classList.toggle("has-target", Boolean(tutorialTarget));
  elements.tutorialSpotlight.classList.toggle("is-hidden", !tutorialTarget);
  if (tutorialTarget) tutorialTarget.scrollIntoView({ behavior: "auto", block: "center", inline: "center" });
  window.requestAnimationFrame(() => {
    positionTutorialSpotlight();
    elements.tutorialNextButton.focus();
  });
}

function startTutorial() {
  tutorialIndex = 0;
  tutorialTarget = null;
  tutorialHasWorld = false;
  tutorialReturnFocus = document.activeElement;
  elements.tutorialOverlay.hidden = false;
  showTutorialStep();
}

function hideTutorialOverlay() {
  elements.tutorialOverlay.hidden = true;
  elements.tutorialOverlay.classList.remove("has-target");
  elements.tutorialSpotlight.classList.add("is-hidden");
  tutorialTarget = null;
}

function finishTutorial() {
  hideTutorialOverlay();

  if (tutorialHasWorld) {
    state.debug = false;
    elements.debugButton.setAttribute("aria-pressed", "false");
    elements.debugButton.innerHTML = '<span class="eye-icon" aria-hidden="true">◉</span> Показать мины';
    renderDebugState();
    if (!elements.gamePanel.classList.contains("is-hidden")) {
      elements.gameMessage.className = "game-message visible info";
      elements.gameMessage.textContent = "Обучение завершено. Попробуйте самостоятельно обезвредить подготовленное поле.";
      startTimer();
      const firstClosedCell = elements.board.querySelector(".cell:not(.revealed)");
      if (firstClosedCell) firstClosedCell.focus();
      return;
    }
  }
  if (tutorialReturnFocus instanceof HTMLElement) tutorialReturnFocus.focus();
}

function moveTutorial(direction) {
  const nextIndex = tutorialIndex + direction;
  if (nextIndex < 0) return;
  if (nextIndex >= tutorialSteps.length) {
    finishTutorial();
    return;
  }
  tutorialIndex = nextIndex;
  showTutorialStep();
}

async function loadDefaultSettingsFile() {
  const fallbackSettings = settingsPayloadFromForm();
  try {
    const response = await fetch("./defaul_setting.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    if (payload.kind !== "weighted-minesweeper-settings" || payload.version !== 1 || !payload.settings) {
      throw new Error("неподдерживаемый формат файла");
    }
    applyLoadedSettings(payload.settings);
  } catch (error) {
    try { applyLoadedSettings(fallbackSettings); }
    catch { /* Встроенный набор уже был создан до загрузки файла. */ }
    const localFileHint = window.location.protocol === "file:"
      ? " Запустите игру через node server.js, чтобы браузер мог прочитать JSON."
      : "";
    showSetupError(`Не удалось загрузить defaul_setting.json (${error.message}). Использованы встроенные настройки.${localFileHint}`);
  }
}

async function initializeApplication() {
  createScannerLevelButtons();
  createMaskEditor(elements.visionGrid, DEFAULT_VISION_OFFSETS, updateVisionSettings);
  createMaskEditor(elements.scannerGrid, CROSS_SCAN_OFFSETS);
  addMineType("1", 10);
  addMineType("-0,5", 4);
  addFlagType("Универсальный", "#c8f44c");
  addFlagType("Опасная мина", "#ff646f");
  syncLogicAttemptsState();
  await loadDefaultSettingsFile();
  elements.quickPlayButton.disabled = false;
  elements.scannerChallengeButton.disabled = false;
  elements.singlePlayerButton.disabled = false;
  elements.menuTutorialButton.disabled = false;
  elements.networkPlayerButton.disabled = SINGLE_PLAYER_BUILD;
}

elements.addMineTypeButton.addEventListener("click", () => {
  addMineType("-1", 3);
  scheduleHostSettingsSync();
});
elements.addFlagTypeButton.addEventListener("click", () => {
  addFlagType(`Флаг ${elements.flagTypes.children.length + 1}`, "#62b5ff");
  scheduleHostSettingsSync();
});
elements.startButton.addEventListener("click", () => {
  if (networkSession.mode === "network") void startNetworkGame();
  else beginGame();
});
elements.newGameButton.addEventListener("click", () => {
  if (networkSession.mode === "network") resetNetworkGame();
  else {
    if (state.quickPlay) applyLoadedSettings(serializeSettings(state));
    returnToSetup();
  }
});
elements.playAgainButton.addEventListener("click", () => startBoard(state, { quickPlay: state.quickPlay }));
elements.challengeRetryButton.addEventListener("click", () => {
  const { levelIndex, variantIndex } = state.scannerChallenge;
  startScannerChallenge(levelIndex, variantIndex);
});
elements.challengeVariantButton.addEventListener("click", () => {
  const { levelIndex, variantIndex } = state.scannerChallenge;
  const variantCount = SCANNER_CHALLENGES[levelIndex].variants.length;
  startScannerChallenge(levelIndex, (variantIndex + 1) % variantCount);
});
elements.challengeLevelsButton.addEventListener("click", showScannerChallengeLevels);
elements.challengeNextLevelButton.addEventListener("click", () => startScannerChallenge(state.scannerChallenge.levelIndex + 1));
elements.scanButton.addEventListener("click", () => {
  scannerArmed = !scannerArmed;
  updateScannerControls();
});
elements.debugButton.addEventListener("click", toggleDebug);
elements.saveSettingsButton.addEventListener("click", saveSettings);
elements.loadSettingsButton.addEventListener("click", () => {
  elements.settingsFileInput.value = "";
  elements.settingsFileInput.click();
});
elements.loadWorldButton.addEventListener("click", () => {
  elements.worldFileInput.value = "";
  elements.worldFileInput.click();
});
elements.saveWorldButton.addEventListener("click", saveWorld);
elements.settingsFileInput.addEventListener("change", async () => {
  try { await loadSettingsFile(elements.settingsFileInput.files[0]); }
  catch (error) { showSetupError(error.message); }
});
elements.worldFileInput.addEventListener("change", async () => {
  try { await loadWorldFile(elements.worldFileInput.files[0]); }
  catch (error) {
    returnToSetup();
    showSetupError(error.message);
  }
});
elements.logicModeInput.addEventListener("change", () => {
  syncLogicAttemptsState();
  scheduleHostSettingsSync();
});
elements.resetVisionButton.addEventListener("click", () => setVisionOffsets(DEFAULT_VISION_OFFSETS));
elements.resetScannerButton.addEventListener("click", () => setMaskOffsets(elements.scannerGrid, CROSS_SCAN_OFFSETS));
elements.clearScannerButton.addEventListener("click", () => setMaskOffsets(elements.scannerGrid, []));
elements.scannerChargeInput.addEventListener("input", updateSummary);
elements.quickPlayButton.addEventListener("click", startQuickPlay);
elements.scannerChallengeButton.addEventListener("click", showScannerChallengeLevels);
elements.singlePlayerButton.addEventListener("click", startSinglePlayerMode);
elements.menuTutorialButton.addEventListener("click", () => {
  startSinglePlayerMode();
  startTutorial();
});
document.querySelectorAll("[data-main-menu]").forEach(button => button.addEventListener("click", showModeSelection));
if (!SINGLE_PLAYER_BUILD) elements.networkPlayerButton.addEventListener("click", showNetworkMenu);
elements.createRoomButton.addEventListener("click", createNetworkRoom);
elements.joinRoomButton.addEventListener("click", joinNetworkRoom);
elements.roomCodeInput.addEventListener("input", () => {
  elements.roomCodeInput.value = elements.roomCodeInput.value.toUpperCase().replace(/[^A-Z2-9]/g, "").slice(0, 5);
});
elements.tutorialButton.addEventListener("click", startTutorial);
elements.tutorialCloseButton.addEventListener("click", finishTutorial);
elements.tutorialBackButton.addEventListener("click", () => moveTutorial(-1));
elements.tutorialNextButton.addEventListener("click", () => moveTutorial(1));
window.addEventListener("resize", positionTutorialSpotlight);
window.addEventListener("scroll", positionTutorialSpotlight, { passive: true });
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (!elements.tutorialOverlay.hidden) {
    event.preventDefault();
    finishTutorial();
  } else if (scannerArmed) {
    event.preventDefault();
    scannerArmed = false;
    updateScannerControls();
    elements.scanButton.focus();
  }
});
window.addEventListener("beforeunload", () => {
  if (!networkSession.clientId) return;
  const body = new Blob([JSON.stringify({ clientId: networkSession.clientId, type: "leave" })], { type: "application/json" });
  navigator.sendBeacon("/api/action", body);
});
[elements.rowsInput, elements.columnsInput, elements.logicAttemptsInput, elements.solverCountsInput].forEach(input => input.addEventListener("input", () => {
  updateSummary();
  scheduleHostSettingsSync();
}));

void initializeApplication();
