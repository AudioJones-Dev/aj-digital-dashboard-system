import assert from "node:assert/strict";
import fs from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MotionConfig, motion } from "motion/react";
import { animate, createScope } from "animejs";

const lock = JSON.parse(fs.readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
const expected = { "motion": "14.14.0", "animejs": "5.0.0" };
for (const [name, version] of Object.entries(expected)) {
  assert.equal(lock.packages[`node_modules/${name}`].version, version, `${name} pin`);
}
const html = renderToStaticMarkup(React.createElement(MotionConfig, { reducedMotion: "always" },
  React.createElement(motion.div, { initial: false, animate: { opacity: 1 } }, "AJDS motion smoke check")));
assert.ok(html.includes("AJDS motion smoke check"), "Motion supports the installed React SSR boundary");
assert.equal(typeof createScope, "function", "Anime React lifecycle scope export");
const target = { progress: 0 };
const animation = animate(target, { progress: [0, 1], duration: 100, autoplay: false });
try {
  animation.seek(100);
  assert.equal(target.progress, 1, "Anime reaches the requested endpoint");
} finally { animation.revert(); }
assert.equal(target.progress, 0, "Anime cleanup restores the original value");
console.log("AJDS toolkit: pinned versions, Motion React SSR, Anime endpoint and cleanup passed.");
