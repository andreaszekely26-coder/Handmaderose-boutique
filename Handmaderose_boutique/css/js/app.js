import { £, q, el, favStore } from "./utils.js";

const state = { search: "", category: "all", faves: favStore.get() };

const grid   = q("#grid");
const empty  = q("#empty");
const yearEl = q("#year");
const catSel = q("#category");

function populateCategories(products) {
  const cats = Array.from(new Set(products.map(p => p.category))).sort();
  cats.forEach(c => {
    const o = el("option"); o.value = c; o.textContent = c; catSel.appendChild(o);
  });
}

function filterProducts(products) {
  return products.filter(p => {
    const byCat = state.category === "all" || p.category === state.category;
    const byTxt = p.name.toLowerCase().includes(state.search.toLowerCase());
    return byCat && byTxt;
  });
}

function render(products) {
  grid.innerHTML = "";
  const filtered = filterProducts(products);

  if (filtered.length === 0) { empty.classList.remove("hidden"); return; }
  empty.classList.add("hidden");

  filtered.forEach(p => {
    const li = el("li", "group rounded-2xl bg-white shadow hover:shadow-md border overflow-hidden");
    li.innerHTML = `
      <img src="${p.img}" alt="${p.name}" class="h-48 w-full object-cover" />
      <div class="p-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="font-medium">${p.name}</h3>
            <p class="text-sm text-stone-500">${p.category}</p>
          </div>
          <button class="fav-btn rounded border px-2 py-1 text-sm" aria-label="Toggle favourite" data-id="${p.id}">
            ${state.faves.has(p.id) ? "★" : "☆"}
          </button>
        </div>
        <div class="mt-2 flex items-center justify-between">
          <span class="font-semibold">${£(p.price)}</span>
          <button class="view-btn rounded-lg border px-3 py-1 text-sm hover:bg-rose-100" data-id="${p.id}">Quick view</button>
        </div>
      </div>
    `;
    grid.appendChild(li);
  });
}

function openQuickView(product) {
  const dialog = document.getElementById("faves-dialog");
  dialog.querySelector("#faves-title").textContent = product.name;
  const list = dialog.querySelector("#faves-list");
  list.innerHTML = `
    <li class="py-3">
      <img src="${product.img}" alt="" class="h-40 w-full object-cover rounded-lg"/>
      <p class="mt-2 text-sm text-stone-700">${product.desc}</p>
      <div class="mt-2 flex items-center justify-between">
        <span class="font-semibold">${£(product.price)}</span>
        <a class="underline" href="https://rosesbyandrea.etsy.com" target="_blank" rel="noopener">Buy on Etsy</a>
      </div>
    </li>
  `;
  dialog.classList.remove("hidden");
  dialog.dataset.mode = "modal";
}

function renderFaves() {
  const list = document.getElementById("faves-list");
  list.innerHTML = "";
  const items = window.PRODUCTS.filter(p => state.faves.has(p.id));
  if (items.length === 0) { list.innerHTML = `<li class="py-4 text-stone-500">You haven’t favourited anything yet.</li>`; return; }
  items.forEach(p => {
    const li = el("li", "py-3 flex items-center gap-3");
    li.innerHTML = `
      <img src="${p.img}" alt="${p.name}" class="h-16 w-16 object-cover rounded-md"/>
      <div class="flex-1">
        <div class="font-medium">${p.name}</div>
        <div class="text-sm text-stone-500">${£(p.price)}</div>
      </div>
      <a class="underline text-sm" href="https://rosesbyandrea.etsy.com" target="_blank" rel="noopener">Buy</a>
      <button class="remove-fav rounded border px-2 py-1 text-sm" data-id="${p.id}">Remove</button>
    `;
    list.appendChild(li);
  });
}

function attachEvents() {
  yearEl.textContent = new Date().getFullYear();

  q("#search").addEventListener("input", (e) => {
    state.search = e.target.value; render(window.PRODUCTS);
  });

  catSel.addEventListener("change", (e) => {
    state.category = e.target.value; render(window.PRODUCTS);
  });

  document.addEventListener("click", (e) => {
    if (e.target.matches(".fav-btn")) {
      const id = e.target.dataset.id;
      if (state.faves.has(id)) state.faves.delete(id); else state.faves.add(id);
      favStore.set(state.faves); render(window.PRODUCTS);
    }
    if (e.target.matches(".view-btn")) {
      const p = window.PRODUCTS.find(x => x.id === e.target.dataset.id); if (p) openQuickView(p);
    }
    if (e.target.id === "open-faves") {
      const dialog = document.getElementById("faves-dialog");
      dialog.classList.remove("hidden"); dialog.dataset.mode = "faves"; renderFaves();
    }
    if (e.target.id === "close-faves") {
      document.getElementById("faves-dialog").classList.add("hidden");
    }
    if (e.target.matches(".remove-fav")) {
      const id = e.target.dataset.id; state.faves.delete(id); favStore.set(state.faves);
      renderFaves(); render(window.PRODUCTS);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  populateCategories(window.PRODUCTS);
  attachEvents();
  render(window.PRODUCTS);
});
