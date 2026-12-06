"use strict";

const assert = require("node:assert/strict");
const levels = require("./scanner-challenges.js");

function buildNeighborhoods(rows, columns, cellCount) {
  return Array.from({ length: cellCount }, (_, index) => {
    const row = Math.floor(index / columns);
    const column = index % columns;
    const regular = [];
    const cross = [];
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const y = row + dy;
        const x = column + dx;
        if ((!dx && !dy) || y < 0 || y >= rows || x < 0 || x >= columns) continue;
        const neighbor = y * columns + x;
        regular.push(neighbor);
        if (!dx || !dy) cross.push(neighbor);
      }
    }
    return { regular, cross };
  });
}

function sum(weights, indices) {
  return indices.reduce((total, index) => total + weights[index], 0);
}

function clue(weights, neighbors) {
  return neighbors.some(index => weights[index] !== 0) ? sum(weights, neighbors) : null;
}

function openingCandidates(hidden, opening, actual, neighborhoods) {
  const expected = opening.map(index => clue(actual, neighborhoods[index].regular));
  const weights = new Int8Array(actual.length);
  const candidates = [];
  function enumerate(next, positive, negative) {
    if (positive + negative > hidden.length - next) return;
    if (positive === 0 && negative === 0) {
      if (opening.every((index, clueIndex) => clue(weights, neighborhoods[index].regular) === expected[clueIndex])) {
        candidates.push(weights.slice());
      }
      return;
    }
    const index = hidden[next];
    enumerate(next + 1, positive, negative);
    if (positive) {
      weights[index] = 1;
      enumerate(next + 1, positive - 1, negative);
    }
    if (negative) {
      weights[index] = -1;
      enumerate(next + 1, positive, negative - 1);
    }
    weights[index] = 0;
  }
  enumerate(0, actual.filter(weight => weight === 1).length, actual.filter(weight => weight === -1).length);
  return candidates;
}

function scanGroups(candidates, cross) {
  const groups = new Map();
  for (const candidate of candidates) {
    const reading = sum(candidate, cross);
    if (!groups.has(reading)) groups.set(reading, []);
    groups.get(reading).push(candidate);
  }
  return [...groups.values()];
}

function canSolve(candidates, opening, neighborhoods, charges) {
  if (candidates.length === 1) return true;
  if (charges === 0) return false;
  return opening.some(index => {
    const groups = scanGroups(candidates, neighborhoods[index].cross);
    return groups.length > 1 && groups.every(group => canSolve(group, opening, neighborhoods, charges - 1));
  });
}

for (const { name, requiredScans, variants } of levels) {
  const layouts = new Set();
  for (const [variantIndex, { grid, suggestedCell }] of variants.entries()) {
    const label = `${name}, variant ${variantIndex + 1}`;
    assert.ok(grid.length > 0 && grid.every(row => row.length === grid[0].length && /^[+.o-]+$/.test(row)), label);
    const symbols = [...grid.join("")];
    const actual = symbols.map(symbol => symbol === "+" ? 1 : symbol === "-" ? -1 : 0);
    assert.ok(!layouts.has(actual.join()), `${label} repeats a mine layout`);
    layouts.add(actual.join());
    const opening = symbols.flatMap((symbol, index) => symbol === "o" ? [index] : []);
    const hidden = symbols.flatMap((symbol, index) => symbol !== "o" ? [index] : []);
    const neighborhoods = buildNeighborhoods(grid.length, grid[0].length, symbols.length);
    const candidates = openingCandidates(hidden, opening, actual, neighborhoods);
    assert.equal(candidates.length, 2 ** requiredScans, `${label} has the wrong number of opening layouts`);

    // No safe regular move can distinguish any pair of remaining layouts.
    for (const [index, { regular, cross }] of neighborhoods.entries()) {
      const safe = candidates.filter(weights => weights[index] === 0);
      assert.ok(new Set(safe.map(weights => clue(weights, regular))).size <= 1, `${label} can be distinguished with a regular clue`);
      if (requiredScans === 2 && safe.length === candidates.length) {
        assert.ok(scanGroups(candidates, cross).every(group => group.length > 1), `${label} can be solved in one scan`);
      }
    }
    assert.ok(canSolve(candidates, opening, neighborhoods, requiredScans), `${label} cannot be solved within its scan budget`);
    if (suggestedCell !== undefined) {
      assert.ok(opening.includes(suggestedCell) && clue(actual, neighborhoods[suggestedCell].regular) === 0, `${label} needs a highlighted zero`);
      assert.equal(scanGroups(candidates, neighborhoods[suggestedCell].cross).length, candidates.length, `${label} highlights an unhelpful scan`);
    } else {
      assert.ok(opening.some(index => scanGroups(candidates, neighborhoods[index].cross).length === 1), `${label} needs at least one unhelpful scan`);
    }
    console.log(`${label}: ${candidates.length} layouts, ${requiredScans} required scan(s)`);
  }
}
