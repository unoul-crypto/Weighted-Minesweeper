"use strict";

const fs = require("node:fs");
const path = require("node:path");

const destination = path.join(__dirname, "dist", "itch");
const indexPath = path.join(__dirname, "index.html");
const index = fs.readFileSync(indexPath, "utf8");
const singlePlayerIndex = index.replace(/<html\b/, "<html data-single-player");
if (singlePlayerIndex === index) throw new Error("Could not mark index.html as a single-player build.");

fs.mkdirSync(destination, { recursive: true });
fs.writeFileSync(path.join(destination, "index.html"), singlePlayerIndex);
for (const file of ["styles.css", "i18n.js", "scanner-challenges.js", "app.js", "defaul_setting.json"]) {
  fs.copyFileSync(path.join(__dirname, file), path.join(destination, file));
}
console.log(`HTML5 build written to ${path.relative(__dirname, destination)}`);
