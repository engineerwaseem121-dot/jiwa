const test = require("node:test");
const assert = require("node:assert/strict");
const { chordMatches, virtualKey } = require("../app/win-hotkey");

const ctrlSpace = { vk: virtualKey("Space"), modifiers: new Set(["Control"]) };

test("Ctrl+Space matches only while Ctrl is held", () => {
  const held = (keys) => (code) => keys.includes(code);
  assert.equal(chordMatches(ctrlSpace, 0x20, held([0x11])), true);
  assert.equal(chordMatches(ctrlSpace, 0x20, held([0x11, 0x12])), false);
  assert.equal(chordMatches(ctrlSpace, 0x20, held([])), false);
  assert.equal(chordMatches(ctrlSpace, 0x41, held([0x11])), false);
});

test("function keys use the Windows virtual-key numbers", () => {
  assert.equal(virtualKey("F1"), 0x70);
  assert.equal(virtualKey("F12"), 0x7b);
  assert.equal(virtualKey("Space"), 0x20);
  assert.equal(virtualKey("K"), 0x4b);
});
