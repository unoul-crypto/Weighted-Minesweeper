"use strict";

// Signs place mines, o starts open, and . starts closed.
const SCANNER_CHALLENGES = [
  {
    name: "First Scan",
    description: "Follow the highlighted clue to learn how the scan works.",
    hint: "Scan the highlighted zero. Its neighbors can contain mines whose weights cancel out.",
    requiredScans: 1,
    variants: [
      { grid: ["o-oo.", ".o.o.", "+.o+.", ".....", "....."], suggestedCell: 6 },
      { grid: ["..oo+", "..-..", ".o.o.", "..o.+", "...o."], suggestedCell: 3 },
      { grid: ["...o.", ".-o..", ".oo.o", "+..+.", "o...."], suggestedCell: 11 }
    ]
  },
  {
    name: "Find the Scan",
    description: "Find which of the open clues is worth scanning.",
    hint: "Two layouts fit the regular clues. Compare their cross sums before choosing a cell to scan.",
    requiredScans: 1,
    variants: [
      { grid: ["-.o.+", "o.+oo", ".o...", "...o.", "....."] },
      { grid: ["o..+o", ".-..o", ".oo..", "o..+.", "..o.."] },
      { grid: ["oo+-o", ".....", ".o.o.", ".o+..", "...o."] }
    ]
  },
  {
    name: "Two Scans",
    description: "Use both charges to narrow down four possible layouts.",
    hint: "Four layouts fit the regular clues. After your first reading, look for a scan that separates the remaining possibilities.",
    requiredScans: 2,
    variants: [
      { grid: ["-.o.+", ".o+oo", ".o...", "o+ooo", "+...-"] },
      { grid: [".-+..", "o.+.o", "..o..", "o.+oo", "..+-."] },
      { grid: [".-++.", ".oooo", "o.o..", "o.+.o", ".+-.."] }
    ]
  }
];

if (typeof module !== "undefined") module.exports = SCANNER_CHALLENGES;
