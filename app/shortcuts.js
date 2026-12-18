// Each phrase maps to one action. Keep unrecognized clauses intact for the model.
const keys = {
  "new tab": "primary+t",
  "open a new tab": "primary+t",
  "open new tab": "primary+t",
  "next tab": "ctrl+tab",
  "previous tab": "ctrl+shift+tab",
  "last tab": "primary+9",
  "reopen closed tab": "primary+shift+t",
  "reopen the last tab": "primary+shift+t",
  "address bar": "primary+l",
  "select the address bar": "primary+l",
  "focus the address bar": "primary+l",
  "find on page": "primary+f",
  "find on this page": "primary+f",
  "zoom in": "primary+=",
  "zoom out": "primary+-",
  "reset zoom": "primary+0",
  "actual size": "primary+0",
  "page down": "pagedown",
  "page up": "pageup",
  "select all": "primary+a",
  "copy selection": "primary+c",
  "copy the selection": "primary+c",
  "copy selected text": "primary+c",
  "bold the selection": "primary+b",
  "bold selected text": "primary+b",
  "italicize the selection": "primary+i",
  "italicize selected text": "primary+i",
  "underline the selection": "primary+u",
  "underline selected text": "primary+u",
};
const navigation = {
  "go back": ["primary+[", "alt+left"],
  "go forward": ["primary+]", "alt+right"],
  "switch apps": ["primary+tab", "alt+tab"],
  "scroll to the top": ["primary+up", "ctrl+home"],
  "scroll to the bottom": ["primary+down", "ctrl+end"],
  "start of line": ["primary+left", "home"],
  "end of line": ["primary+right", "end"],
  "select to the start of the line": ["primary+shift+left", "shift+home"],
  "select to the end of the line": ["primary+shift+right", "shift+end"],
  "select previous word": ["alt+shift+left", "ctrl+shift+left"],
  "select next word": ["alt+shift+right", "ctrl+shift+right"],
};
// [mac, windows/linux]. Null means that desktop has no matching key.
const fast = {
  "close tab": ["primary+w", "primary+w"],
  "close the tab": ["primary+w", "primary+w"],
  refresh: ["primary+r", "primary+r"],
  reload: ["primary+r", "primary+r"],
  "reload the page": ["primary+r", "primary+r"],
  "refresh the page": ["primary+r", "primary+r"],
  undo: ["primary+z", "primary+z"],
  redo: ["primary+shift+z", "primary+y"],
  save: ["primary+s", "primary+s"],
  paste: ["primary+v", "primary+v"],
  cut: ["primary+x", "primary+x"],
  copy: ["primary+c", "primary+c"],
  "new window": ["primary+n", "primary+n"],
  "open a new window": ["primary+n", "primary+n"],
  "lock screen": ["ctrl+primary+q", "meta+l"],
  "lock the computer": ["ctrl+primary+q", "meta+l"],
  "snap left": [null, "meta+left"],
  "snap right": [null, "meta+right"],
  "task view": ["ctrl+up", "meta+tab"],
  "show task view": ["ctrl+up", "meta+tab"],
  "minimize all": ["alt+primary+m", "meta+m"],
  "minimize all windows": ["alt+primary+m", "meta+m"],
  "next desktop": ["ctrl+right", "ctrl+meta+right"],
  "previous desktop": ["ctrl+left", "ctrl+meta+left"],
};
const press = (text) => ({ action: "press", text });
function shortcut(text, platform) {
  if (Object.hasOwn(navigation, text))
    return press(navigation[text][platform === "darwin" ? 0 : 1]);
  if (Object.hasOwn(keys, text)) return press(keys[text]);
  const relative =
    /^(?:go|switch) to (?:the )?((?:next|previous|last) tab)$/.exec(text);
  if (relative) return press(keys[relative[1]]);
  const tab = /^(?:go to |switch to )?tab ([1-9])$/.exec(text);
  if (tab) return press("primary+" + tab[1]);
  const arrow = /^press (?:the )?(left|right|up|down) arrow(?: key)?$/.exec(
    text,
  );
  if (arrow) return press(arrow[1]);
  const scroll =
    /^scroll (up|down)(?: (a (?:little(?: bit)?|bit)(?: more)?|more|again|\d+))?$/.exec(
      text,
    );
  if (scroll) {
    const [, direction, amount] = scroll;
    const dy = amount?.startsWith("a ")
      ? 200
      : !amount || amount === "more" || amount === "again"
        ? 600
        : Number(amount);
    return { action: "scroll", dy: direction === "up" ? -dy : dy };
  }
  if (/^(?:right|double)[ -]click$/.test(text))
    return {
      action: text.startsWith("right") ? "right_click" : "double_click",
    };
  if (/^(?:take a |copy a )?screenshot$/.test(text))
    return { action: "copy_region", x: 0, y: 0, w: 1000, h: 1000 };
  if (Object.hasOwn(fast, text)) {
    const chord = fast[text][platform === "darwin" ? 0 : 1];
    if (chord) return press(chord);
    return;
  }
  // Same desktop keys Skydive-style agents use, with no model and no API key.
  if (text === "show desktop" || text === "show the desktop")
    return press("meta+d");
  if (text === "minimize" || text === "minimize window")
    return press(platform === "darwin" ? "primary+m" : "meta+down");
  if (
    (text === "maximize" || text === "maximize window") &&
    platform !== "darwin"
  )
    return press("meta+up");
}
module.exports = { shortcut };
