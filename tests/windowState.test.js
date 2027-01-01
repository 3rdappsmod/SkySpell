"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { trackWindowBounds } = require("../src/main/window-state");

test("창 이동은 모아서 저장하고 닫을 때 마지막 위치를 즉시 저장한다", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const window = new EventEmitter();
  let x = 0;
  Object.assign(window, { isDestroyed: () => false, isMaximized: () => false, getNormalBounds: () => ({ x, y: 0, width: 900, height: 600 }) });
  const writes = [];
  trackWindowBounds(window, { set: (key, value) => writes.push([key, value]) });

  for (x = 1; x <= 50; x++) window.emit("move");
  assert.equal(writes.length, 0);
  t.mock.timers.tick(250);
  assert.equal(writes.length, 1);

  x = 99;
  window.emit("resize");
  window.emit("close");
  assert.deepEqual(writes[1], ["windowBounds", { x: 99, y: 0, width: 900, height: 600, maximized: false }]);
  t.mock.timers.tick(250);
  assert.equal(writes.length, 2);
});
