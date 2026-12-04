const base = new URL(".", import.meta.url);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let cats = [];
let entries = [], cur = "";
const root = document.getElementById("codex");
function seal() {
  const ids = ["03","07","11","02","14","09"];
  return `<p class="codex-seal" aria-label="Sealed">${ids.map((n) => `<img src="${new URL(`glyphs/claw-${n}.svg`, base)}" alt="" width="34" height="34">`).join("")}</p>`;
}
const TAGS = [["record", "Record"], ["stream", "Timestream"], ["earned", "Earned"], ["knownBy", "Known to"], ["pages", "Pages"]];
function tags(t) {
  if (!t) return "";
  const rows = TAGS.filter(([k]) => t[k]).map(([k, n]) => `<div><dt>${esc(n)}</dt><dd>${esc(t[k])}</dd></div>`);
  return rows.length ? `<dl class="tags">${rows.join("")}</dl>` : "";
}
function linksHtml(links) {
  if (!links || !links.length) return "";
  const buttons = links.map((l) => l.kind === "leaf"
    ? `<button type="button" class="link-leaf" data-leaf-link="${esc(l.id)}">${esc(l.title)}</button>`
    : `<button type="button" data-id="${esc(l.id)}">${esc(l.title)}</button>`).join("");
  return `<div class="codex-links"><p class="kicker">Bound to</p>${buttons}</div>`;
}
function tiesHtml(ties) {
  if (!ties || !ties.length) return "";
  const rows = ties.map((t) => `<li><span class="tie-label">${esc(t.label)}</span> <button type="button" data-id="${esc(t.id)}">${esc(t.title)}</button></li>`).join("");
  return `<div class="codex-ties"><p class="kicker">Ties</p><ul>${rows}</ul></div>`;
}
function recordHtml(leaf) {
  if (!leaf) return "";
  const rows = leaf.sealed.map((s) => `<li><span>${esc(s.heading)}</span></li>`).join("");
  return `<div class="codex-record"><p class="kicker">The full record</p>${rows ? `<ul>${rows}</ul>` : ""}<button type="button" class="link-leaf" data-leaf-link="${esc(leaf.id)}">Open the record</button></div>`;
}
function render() {
  const list = entries.filter((e) => e.cat === cur);
  root.querySelector(".codex-tabs").innerHTML = cats.map((c) => `<button type="button" data-cat="${c}" aria-pressed="${c === cur}">${c}</button>`).join("");
  let group = null;
  root.querySelector(".codex-list").innerHTML = list.map((e) => {
    const head = e.group && e.group !== group ? `<li class="codex-group">${esc(e.group)}</li>` : "";
    group = e.group || group;
    return `${head}<li><button type="button" data-id="${esc(e.id)}">${esc(e.title)}</button></li>`;
  }).join("");
}
function show(id) {
  const e = entries.find((x) => x.id === id);
  const art = root.querySelector(".codex-entry");
  art.hidden = false;
  art.innerHTML = `<p class="kicker">${esc(e.cat)}</p><h3>${esc(e.title)}</h3>${tags(e.tags)}${e.text.length ? e.text.map((t) => `<p>${esc(t)}</p>`).join("") : `<p class="codex-shut">The stacks hold this record under seal.</p>`}${e.sealed ? seal() : ""}${tiesHtml(e.ties)}${recordHtml(e.leaf)}${linksHtml(e.links)}`;
  art.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
root.addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.cat) { cur = b.dataset.cat; render(); }
  if (b.dataset.id) {
    const e = entries.find((x) => x.id === b.dataset.id);
    if (e && e.cat !== cur) { cur = e.cat; render(); }
    show(b.dataset.id);
  }
  if (b.dataset.leafLink) document.dispatchEvent(new CustomEvent("archives:leaf", { detail: { id: b.dataset.leafLink, origin: b } }));
});
document.addEventListener("codex:show", (ev) => {
  const e = entries.find((x) => x.id === ev.detail);
  if (!e) return;
  cur = e.cat;
  render();
  show(e.id);
});
fetch(new URL(`entries.json${new URL(import.meta.url).search}`, base)).then((r) => r.json()).then((d) => {
  entries = d;
  cats = [...new Set(d.map((e) => e.cat))];
  cur = cats[0] || "";
  render();
});
