// Windows delivers Ctrl+Space to the text input service before Electron's
// hotkey, so the floating bar never opens. A low-level hook sees the keys first.
const koffi = require("koffi");
const { parse } = require("./hotkey");

const user32 = koffi.load("user32.dll");
const keyInfo = koffi.struct("KBDLLHOOKSTRUCT", {
  vkCode: "uint32",
  scanCode: "uint32",
  flags: "uint32",
  time: "uint32",
  dwExtraInfo: "uintptr",
});
const hookProc = koffi.proto(
  "intptr __stdcall LowLevelKeyboardProc(int nCode, uintptr wParam, intptr lParam)",
);
const setHook = user32.func(
  "void *__stdcall SetWindowsHookExW(int idHook, void *fn, void *mod, uint32 threadId)",
);
const clearHook = user32.func("int __stdcall UnhookWindowsHookEx(void *hook)");
const nextHook = user32.func(
  "intptr __stdcall CallNextHookEx(void *hook, int code, uintptr wParam, intptr lParam)",
);
const keyState = user32.func("int16 __stdcall GetAsyncKeyState(int vk)");

const named = {
  Space: 0x20,
  Enter: 0x0d,
  Tab: 0x09,
  Left: 0x25,
  Up: 0x26,
  Right: 0x27,
  Down: 0x28,
};
const modifiers = { Control: 0x11, Alt: 0x12, Shift: 0x10 };
const KEY_UP = 0x80;

function virtualKey(key) {
  if (named[key]) return named[key];
  const fn = /^F([1-9]|1\d|2[0-4])$/.exec(key);
  if (fn) return 0x6f + Number(fn[1]);
  if (/^[A-Z0-9]$/.test(key)) return key.charCodeAt(0);
  return 0;
}

// True when this key is the chord and the saved modifiers are the ones held.
function chordMatches(chord, vk, held) {
  if (!chord || vk !== chord.vk) return false;
  return Object.entries(modifiers).every(
    ([name, code]) => chord.modifiers.has(name) === held(code),
  );
}

class WindowsHotkey {
  constructor(fallback) {
    this.fallback = fallback;
    this.chord = null;
    this.callback = null;
    this.latched = false;
    this.hook = null;
    this.proc = koffi.register((code, wParam, lParam) => {
      return this.onKey(code, wParam, lParam);
    }, koffi.pointer(hookProc));
  }
  held(code) {
    return (keyState(code) & 0x8000) !== 0;
  }
  onKey(code, wParam, lParam) {
    if (code < 0 || !this.chord) return nextHook(null, code, wParam, lParam);
    try {
      const info = koffi.decode(lParam, keyInfo);
      const up = (info.flags & KEY_UP) !== 0;
      if (info.vkCode !== this.chord.vk) return nextHook(null, code, wParam, lParam);
      if (up) {
        const eat = this.latched;
        this.latched = false;
        if (eat) return 1;
      } else if (!this.latched && chordMatches(this.chord, info.vkCode, (vk) => this.held(vk))) {
        this.latched = true;
        const fire = this.callback;
        setImmediate(() => fire?.());
        return 1;
      }
    } catch {
      // A bad key event must not disable the rest of the keyboard.
    }
    return nextHook(null, code, wParam, lParam);
  }
  ensure() {
    if (this.hook) return true;
    this.hook = setHook(13, this.proc, null, 0);
    return !!this.hook;
  }
  register(value, fn) {
    const parsed = parse(value, "win32");
    const vk = parsed && virtualKey(parsed.key);
    if (!vk) return false;
    if (!this.ensure()) return this.fallback.register(value, fn);
    if (this.fallbackValue) this.fallback.unregister(this.fallbackValue);
    this.fallbackValue = null;
    this.chord = { vk, modifiers: new Set(parsed.keys), value };
    this.callback = fn;
    this.latched = false;
    return true;
  }
  unregister(value) {
    if (this.chord?.value === value) {
      this.chord = null;
      this.callback = null;
      this.latched = false;
    }
    if (this.fallbackValue === value) {
      this.fallback.unregister(value);
      this.fallbackValue = null;
    }
  }
  isRegistered(value) {
    return (
      this.chord?.value === value ||
      (this.fallbackValue === value && this.fallback.isRegistered(value))
    );
  }
  close() {
    if (this.hook) clearHook(this.hook);
    this.hook = null;
    this.chord = null;
    this.callback = null;
    if (this.proc) koffi.unregister(this.proc);
    this.proc = null;
  }
}
module.exports = { WindowsHotkey, chordMatches, virtualKey };
