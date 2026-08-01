"use strict";

const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const PLAYER_COLORS = ["#c8f44c", "#62b5ff", "#ff9f43", "#e99cff", "#ff646f", "#62e0c1", "#ffd166", "#a78bfa"];
const rooms = new Map();
const clients = new Map();

function sendJson(response, status, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store"
  });
  response.end(body);
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) request.destroy();
    });
    request.on("end", () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { reject(new Error("Некорректный JSON.")); }
    });
    request.on("error", reject);
  });
}

function cleanName(value) {
  const name = String(value || "").trim().replace(/\s+/g, " ").slice(0, 24);
  if (!name) throw new Error("Укажите имя игрока.");
  return name;
}

function passwordDigest(value) {
  const password = String(value || "");
  if (password.length > 64) throw new Error("Пароль слишком длинный.");
  return password ? crypto.createHash("sha256").update(password, "utf8").digest() : null;
}

function passwordMatches(expected, value) {
  if (!expected) return true;
  const actual = passwordDigest(value);
  return Boolean(actual) && actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

function createRoomCode() {
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    let code = "";
    for (let index = 0; index < 5; index += 1) code += ROOM_ALPHABET[crypto.randomInt(ROOM_ALPHABET.length)];
    if (!rooms.has(code)) return code;
  }
  throw new Error("Не удалось создать код комнаты.");
}

function createClient(room, name) {
  const clientId = crypto.randomUUID();
  const player = {
    id: crypto.randomUUID(),
    name,
    color: PLAYER_COLORS[room.players.length % PLAYER_COLORS.length],
    clientId,
    marker: null,
    markerTimer: null
  };
  room.players.push(player);
  clients.set(clientId, { id: clientId, roomCode: room.code, playerId: player.id, stream: null, disconnectTimer: null });
  return { clientId, player };
}

function normalizeRational(numerator, denominator) {
  if (denominator === 0n) throw new Error("Вес с нулевым знаменателем.");
  if (denominator < 0n) { numerator = -numerator; denominator = -denominator; }
  if (numerator === 0n) return { numerator: 0n, denominator: 1n };
  let left = numerator < 0n ? -numerator : numerator;
  let right = denominator;
  while (right !== 0n) [left, right] = [right, left % right];
  return { numerator: numerator / left, denominator: denominator / left };
}

function parseWeight(value) {
  const normalized = String(value).trim().replace(",", ".");
  const fraction = normalized.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if (fraction) return normalizeRational(BigInt(fraction[1]), BigInt(fraction[2]));
  const decimal = normalized.match(/^([+-]?)(\d+)(?:\.(\d+))?$/);
  if (!decimal) throw new Error(`Некорректный вес: ${value}`);
  const digits = decimal[3] || "";
  const sign = decimal[1] === "-" ? -1n : 1n;
  return normalizeRational(sign * BigInt(decimal[2] + digits), 10n ** BigInt(digits.length));
}

function addRationals(left, right) {
  return normalizeRational(
    left.numerator * right.denominator + right.numerator * left.denominator,
    left.denominator * right.denominator
  );
}

function formatWeight(value) {
  return value.denominator === 1n ? value.numerator.toString() : `${value.numerator}/${value.denominator}`;
}

function validateSettings(raw) {
  if (!raw || !Number.isInteger(raw.rows) || !Number.isInteger(raw.columns) || raw.rows < 3 || raw.rows > 30 || raw.columns < 3 || raw.columns > 35) {
    throw new Error("Некорректный размер поля.");
  }
  if (!Array.isArray(raw.mines) || raw.mines.length === 0) throw new Error("Нет типов мин.");
  const ids = new Set();
  const mines = raw.mines.map(mine => {
    const id = String(mine.id);
    const count = Number(mine.count);
    if (!id || ids.has(id) || !Number.isInteger(count) || count < 1) throw new Error("Некорректные типы мин.");
    ids.add(id);
    const weight = parseWeight(mine.weight);
    return { id, count, weight, serializedWeight: formatWeight(weight) };
  });
  const totalMines = mines.reduce((sum, mine) => sum + mine.count, 0);
  if (totalMines >= raw.rows * raw.columns) throw new Error("Слишком много мин.");

  if (!Array.isArray(raw.flags) || raw.flags.length === 0) throw new Error("Нет типов флагов.");
  const flagIds = new Set();
  const flags = raw.flags.map(flag => {
    const id = String(flag.id);
    const mineTypeIds = Array.isArray(flag.mineTypeIds) ? flag.mineTypeIds.map(String).filter(typeId => ids.has(typeId)) : [];
    if (!id || flagIds.has(id) || !mineTypeIds.length) throw new Error("Некорректные типы флагов.");
    flagIds.add(id);
    return { id, name: String(flag.name || "Флаг").slice(0, 28), color: String(flag.color || "#c8f44c"), mineTypeIds };
  });

  if (!Array.isArray(raw.visionOffsets)) throw new Error("Не задано поле зрения.");
  const offsetKeys = new Set();
  const visionOffsets = raw.visionOffsets.map(offset => {
    if (!Array.isArray(offset) || offset.length !== 2 || !Number.isInteger(offset[0]) || !Number.isInteger(offset[1]) || Math.abs(offset[0]) > 3 || Math.abs(offset[1]) > 3 || (offset[0] === 0 && offset[1] === 0)) {
      throw new Error("Некорректная маска поля зрения.");
    }
    const key = `${offset[0]},${offset[1]}`;
    if (offsetKeys.has(key)) throw new Error("В маске поля зрения есть повторения.");
    offsetKeys.add(key);
    return [offset[0], offset[1]];
  });

  return {
    rows: raw.rows,
    columns: raw.columns,
    logicMode: Boolean(raw.logicMode),
    logicAttempts: Number(raw.logicAttempts) || 1,
    solverKnowsCounts: raw.solverKnowsCounts !== false,
    visionOffsets,
    totalMines,
    mines,
    flags
  };
}

function visibleIndexes(game, index) {
  const row = Math.floor(index / game.columns);
  const column = index % game.columns;
  return game.visionOffsets.flatMap(([rowOffset, columnOffset]) => {
    const targetRow = row + rowOffset;
    const targetColumn = column + columnOffset;
    return targetRow >= 0 && targetRow < game.rows && targetColumn >= 0 && targetColumn < game.columns
      ? [targetRow * game.columns + targetColumn]
      : [];
  });
}

function revealArea(game, startIndex) {
  const queue = [startIndex];
  const queued = new Set(queue);
  while (queue.length) {
    const index = queue.shift();
    const cell = game.cells[index];
    if (!cell || cell.mine || cell.revealed || cell.flagTypeId) continue;
    cell.revealed = true;
    if (cell.visibleMines === 0) {
      visibleIndexes(game, index).forEach(otherIndex => {
        const other = game.cells[otherIndex];
        if (!other.mine && !other.revealed && !other.flagTypeId && !queued.has(otherIndex)) {
          queued.add(otherIndex);
          queue.push(otherIndex);
        }
      });
    }
  }
}

function createGame(settings, layout, generationMessage, safeIndex) {
  if (!Number.isInteger(safeIndex) || safeIndex < 0 || safeIndex >= settings.rows * settings.columns) {
    throw new Error("Некорректная клетка первого хода.");
  }
  if (!Array.isArray(layout) || layout.length !== settings.totalMines) throw new Error("Некорректная раскладка мин.");
  const mineById = new Map(settings.mines.map(mine => [mine.id, mine]));
  const counts = new Map(settings.mines.map(mine => [mine.id, 0]));
  const occupied = new Set();
  layout.forEach(item => {
    if (!Number.isInteger(item.index)) throw new Error("В раскладке найден нецелый индекс клетки.");
    if (item.index < 0 || item.index >= settings.rows * settings.columns) throw new Error(`Индекс мины ${item.index} находится за пределами поля.`);
    if (occupied.has(item.index)) throw new Error(`В клетке ${item.index} указано несколько мин.`);
    if (!mineById.has(String(item.typeId))) throw new Error(`Неизвестный тип мины: ${item.typeId}.`);
    occupied.add(item.index);
    counts.set(String(item.typeId), counts.get(String(item.typeId)) + 1);
  });
  if (occupied.has(safeIndex)) throw new Error("Выбранная клетка первого хода должна быть безопасной.");
  settings.mines.forEach(mine => {
    if (counts.get(mine.id) !== mine.count) throw new Error("Количество мин не совпадает с настройками.");
  });

  const game = {
    rows: settings.rows,
    columns: settings.columns,
    visionOffsets: settings.visionOffsets,
    totalMines: settings.totalMines,
    startedAt: Date.now(),
    endedAt: null,
    ended: false,
    won: false,
    message: String(generationMessage || "Совместное поле создано."),
    cells: Array.from({ length: settings.rows * settings.columns }, (_, index) => ({
      index,
      mine: false,
      mineTypeId: null,
      weight: null,
      sum: normalizeRational(0n, 1n),
      visibleMines: 0,
      revealed: false,
      flagTypeId: null
    }))
  };
  layout.forEach(item => {
    const mine = mineById.get(String(item.typeId));
    Object.assign(game.cells[item.index], { mine: true, mineTypeId: mine.id, weight: mine.weight });
  });
  game.cells.forEach(cell => {
    if (cell.mine) return;
    const visibleMines = visibleIndexes(game, cell.index).map(index => game.cells[index]).filter(other => other.mine);
    cell.visibleMines = visibleMines.length;
    cell.sum = visibleMines.reduce((sum, mine) => addRationals(sum, mine.weight), normalizeRational(0n, 1n));
  });
  revealArea(game, safeIndex);
  return game;
}

function elapsedSeconds(game) {
  const end = game.endedAt || Date.now();
  return Math.max(0, Math.floor((end - game.startedAt) / 1000));
}

function checkVictory(room) {
  const game = room.game;
  if (!game || game.ended) return;
  const allSafeRevealed = game.cells.filter(cell => !cell.mine).every(cell => cell.revealed);
  const flagsById = new Map(room.settings.flags.map(flag => [flag.id, flag]));
  const allMinesFlagged = game.cells.filter(cell => cell.mine).every(cell => {
    const flag = flagsById.get(cell.flagTypeId);
    return flag && flag.mineTypeIds.includes(cell.mineTypeId);
  });
  if (allSafeRevealed && allMinesFlagged) {
    game.ended = true;
    game.won = true;
    game.endedAt = Date.now();
    game.message = "Команда обезвредила всё поле!";
    room.status = "ended";
  }
}

function serializedSettings(settings) {
  return {
    rows: settings.rows,
    columns: settings.columns,
    logicMode: settings.logicMode,
    logicAttempts: settings.logicAttempts,
    solverKnowsCounts: settings.solverKnowsCounts,
    visionOffsets: settings.visionOffsets,
    mines: settings.mines.map(mine => ({ id: mine.id, weight: mine.serializedWeight, count: mine.count })),
    flags: settings.flags
  };
}

function publicGame(game) {
  return {
    ended: game.ended,
    won: game.won,
    seconds: elapsedSeconds(game),
    totalMines: game.totalMines,
    message: game.message,
    cells: game.cells.map(cell => {
      if (game.ended && cell.mine) {
        return { revealed: true, mine: true, mineTypeId: cell.mineTypeId, weight: formatWeight(cell.weight), flagTypeId: cell.flagTypeId };
      }
      if (cell.revealed) {
        return { revealed: true, mine: false, sum: formatWeight(cell.sum), visibleMines: cell.visibleMines, flagTypeId: null };
      }
      return { revealed: false, mine: false, flagTypeId: cell.flagTypeId };
    })
  };
}

function publicRoom(room) {
  const now = Date.now();
  return {
    code: room.code,
    hostId: room.hostId,
    status: room.status,
    hasPassword: Boolean(room.passwordHash),
    players: room.players.map(({ id, name, color }) => ({ id, name, color })),
    settings: room.settings ? serializedSettings(room.settings) : null,
    game: room.game ? publicGame(room.game) : null,
    pendingFirstMove: room.pendingFirstMove ? {
      index: room.pendingFirstMove.index,
      name: room.pendingFirstMove.name
    } : null,
    markers: room.players.flatMap(player => player.marker && player.marker.expiresAt > now ? [{
      playerId: player.id,
      name: player.name,
      color: player.color,
      index: player.marker.index,
      expiresInMs: player.marker.expiresAt - now
    }] : [])
  };
}

function pushRoom(room) {
  const message = `event: room\ndata: ${JSON.stringify(publicRoom(room))}\n\n`;
  room.players.forEach(player => {
    const client = clients.get(player.clientId);
    if (client && client.stream && !client.stream.destroyed) client.stream.write(message);
  });
}

function removeClient(clientId) {
  const client = clients.get(clientId);
  if (!client) return;
  if (client.disconnectTimer) clearTimeout(client.disconnectTimer);
  const room = rooms.get(client.roomCode);
  clients.delete(clientId);
  if (!room) return;
  const leavingPlayer = room.players.find(player => player.clientId === clientId);
  if (leavingPlayer && leavingPlayer.markerTimer) clearTimeout(leavingPlayer.markerTimer);
  room.players = room.players.filter(player => player.clientId !== clientId);
  if (room.players.length === 0) {
    rooms.delete(room.code);
    return;
  }
  if (room.hostId === client.playerId) room.hostId = room.players[0].id;
  pushRoom(room);
}

function clearRoomMarkers(room) {
  room.players.forEach(player => {
    if (player.markerTimer) clearTimeout(player.markerTimer);
    player.marker = null;
    player.markerTimer = null;
  });
}

function setPlayerMarker(room, player, index) {
  if (player.markerTimer) clearTimeout(player.markerTimer);
  if (player.marker && player.marker.index === index) {
    player.marker = null;
    player.markerTimer = null;
    return;
  }
  const expiresAt = Date.now() + 10_000;
  player.marker = { index, expiresAt };
  player.markerTimer = setTimeout(() => {
    const currentRoom = rooms.get(room.code);
    const currentPlayer = currentRoom && currentRoom.players.find(item => item.id === player.id);
    if (!currentPlayer || !currentPlayer.marker || currentPlayer.marker.expiresAt !== expiresAt) return;
    currentPlayer.marker = null;
    currentPlayer.markerTimer = null;
    pushRoom(currentRoom);
  }, 10_000);
}

function requireClient(clientId) {
  const client = clients.get(String(clientId || ""));
  if (!client) throw new Error("Подключение к комнате потеряно.");
  const room = rooms.get(client.roomCode);
  if (!room) throw new Error("Комната больше не существует.");
  const player = room.players.find(item => item.id === client.playerId);
  if (!player) throw new Error("Игрок не найден в комнате.");
  return { client, room, player };
}

function handleAction(payload) {
  const { client, room, player } = requireClient(payload.clientId);
  switch (payload.type) {
    case "leave":
      removeClient(client.id);
      return;
    case "prepare_game": {
      if (room.hostId !== player.id) throw new Error("Только хозяин может запустить поле.");
      if (room.status !== "waiting") throw new Error("Игра уже запущена.");
      room.settings = validateSettings(payload.settings);
      clearRoomMarkers(room);
      room.game = null;
      room.pendingFirstMove = null;
      room.status = "awaiting_first_move";
      pushRoom(room);
      return;
    }
    case "first_move": {
      if (room.status !== "awaiting_first_move" || room.game || !room.settings) return;
      const index = Number(payload.index);
      if (!Number.isInteger(index) || index < 0 || index >= room.settings.rows * room.settings.columns) return;
      room.pendingFirstMove = { index, playerId: player.id, name: player.name };
      room.status = "generating";
      pushRoom(room);
      return;
    }
    case "start_game": {
      if (room.hostId !== player.id) throw new Error("Только хозяин может создать поле.");
      if (room.status !== "generating" || !room.pendingFirstMove || !room.settings) {
        throw new Error("Сначала один из участников должен выбрать первую клетку.");
      }
      const safeIndex = Number(payload.safeIndex);
      if (safeIndex !== room.pendingFirstMove.index) throw new Error("Клетка первого хода изменилась во время генерации.");
      clearRoomMarkers(room);
      room.game = createGame(room.settings, payload.layout, payload.generationMessage, safeIndex);
      room.pendingFirstMove = null;
      room.status = "playing";
      pushRoom(room);
      return;
    }
    case "update_settings": {
      if (room.hostId !== player.id) throw new Error("Только хозяин может изменять настройки комнаты.");
      if (room.status !== "waiting") throw new Error("Настройки можно менять только до запуска поля.");
      room.settings = validateSettings(payload.settings);
      pushRoom(room);
      return;
    }
    case "reset_game": {
      if (room.hostId !== player.id) throw new Error("Только хозяин может начать новую игру.");
      clearRoomMarkers(room);
      room.game = null;
      room.pendingFirstMove = null;
      room.status = "waiting";
      pushRoom(room);
      return;
    }
    case "open": {
      if (room.status !== "playing" || !room.game || room.game.ended) return;
      const index = Number(payload.index);
      const cell = room.game.cells[index];
      if (!Number.isInteger(index) || !cell || cell.revealed || cell.flagTypeId) return;
      if (cell.mine) {
        room.game.ended = true;
        room.game.won = false;
        room.game.endedAt = Date.now();
        room.game.message = `${player.name} открыл мину. Партия окончена.`;
        room.status = "ended";
      } else {
        revealArea(room.game, index);
        room.game.message = `${player.name} открыл клетку.`;
        checkVictory(room);
      }
      pushRoom(room);
      return;
    }
    case "toggle_flag": {
      if (room.status !== "playing" || !room.game || room.game.ended) return;
      const index = Number(payload.index);
      const cell = room.game.cells[index];
      if (!Number.isInteger(index) || !cell || cell.revealed) return;
      if (cell.flagTypeId) cell.flagTypeId = null;
      else {
        const flagId = String(payload.flagTypeId || "");
        if (!room.settings.flags.some(flag => flag.id === flagId)) throw new Error("Неизвестный тип флага.");
        cell.flagTypeId = flagId;
      }
      room.game.message = `${player.name} изменил флаг.`;
      checkVictory(room);
      pushRoom(room);
      return;
    }
    case "set_marker": {
      if (room.status !== "playing" || !room.game || room.game.ended) return;
      const index = Number(payload.index);
      if (!Number.isInteger(index) || index < 0 || index >= room.game.cells.length) return;
      setPlayerMarker(room, player, index);
      pushRoom(room);
      return;
    }
    default:
      throw new Error("Неизвестное сетевое действие.");
  }
}

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

function serveStatic(request, response, pathname) {
  const requested = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.resolve(ROOT, `.${requested}`);
  const insideRoot = filePath === ROOT || filePath.startsWith(`${ROOT}${path.sep}`);
  if (!insideRoot || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    sendJson(response, 404, { error: "Файл не найден." });
    return;
  }
  response.writeHead(200, {
    "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream",
    "Cache-Control": "no-cache"
  });
  fs.createReadStream(filePath).pipe(response);
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  try {
    if (request.method === "GET" && url.pathname === "/api/health") {
      sendJson(response, 200, { ok: true, rooms: rooms.size });
      return;
    }
    if (request.method === "POST" && url.pathname === "/api/create") {
      const payload = await readJson(request);
      const code = createRoomCode();
      const room = {
        code,
        players: [],
        hostId: null,
        status: "waiting",
        settings: null,
        game: null,
        pendingFirstMove: null,
        passwordHash: passwordDigest(payload.password)
      };
      rooms.set(code, room);
      const { clientId, player } = createClient(room, cleanName(payload.name));
      room.hostId = player.id;
      sendJson(response, 200, { clientId, roomCode: code, playerId: player.id, isHost: true });
      return;
    }
    if (request.method === "POST" && url.pathname === "/api/join") {
      const payload = await readJson(request);
      const code = String(payload.code || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) throw new Error("Комната с таким кодом не найдена.");
      if (!passwordMatches(room.passwordHash, payload.password)) throw new Error("Неверный пароль комнаты.");
      if (room.players.length >= PLAYER_COLORS.length) throw new Error("В комнате уже максимальное число игроков.");
      const { clientId, player } = createClient(room, cleanName(payload.name));
      sendJson(response, 200, { clientId, roomCode: code, playerId: player.id, isHost: room.hostId === player.id });
      pushRoom(room);
      return;
    }
    if (request.method === "GET" && url.pathname === "/api/events") {
      const { client, room } = requireClient(url.searchParams.get("clientId"));
      if (client.disconnectTimer) { clearTimeout(client.disconnectTimer); client.disconnectTimer = null; }
      if (client.stream && !client.stream.destroyed) client.stream.end();
      response.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no"
      });
      response.write(`retry: 2000\nevent: room\ndata: ${JSON.stringify(publicRoom(room))}\n\n`);
      client.stream = response;
      request.on("close", () => {
        if (client.stream === response) client.stream = null;
        client.disconnectTimer = setTimeout(() => removeClient(client.id), 30_000);
      });
      return;
    }
    if (request.method === "POST" && url.pathname === "/api/action") {
      const payload = await readJson(request);
      handleAction(payload);
      sendJson(response, 200, { ok: true });
      return;
    }
    if (request.method === "GET") {
      serveStatic(request, response, decodeURIComponent(url.pathname));
      return;
    }
    sendJson(response, 405, { error: "Метод не поддерживается." });
  } catch (error) {
    sendJson(response, 400, { error: error.message || "Ошибка сервера." });
  }
});

setInterval(() => {
  clients.forEach(client => {
    if (client.stream && !client.stream.destroyed) client.stream.write(": ping\n\n");
  });
}, 20_000).unref();

server.listen(PORT, HOST, () => {
  console.log(`Weighted Minesweeper: http://${HOST}:${PORT}`);
  console.log("Для Tailscale Serve выполните в другом терминале: tailscale serve 3000");
});
