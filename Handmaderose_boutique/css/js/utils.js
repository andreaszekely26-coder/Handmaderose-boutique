export const £ = (n) => "£" + Number(n).toFixed(2);
export const q = (sel) => document.querySelector(sel);
export const el = (tag, cls = "", attrs = {}) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  return e;
};
export const favStore = {
  key: "hrb:faves",
  get() { return new Set(JSON.parse(localStorage.getItem(this.key) || "[]")); },
  set(set) { localStorage.setItem(this.key, JSON.stringify([...set])); }
};
