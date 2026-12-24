// "Search my work": BM25 over the project facts, in the browser.
import { PROJECTS } from "./content.js";
const K1 = 1.5, B = 0.75, TITLE_WEIGHT = 2, WORD = /[a-z0-9]+(?:\.[a-z]+)?(?:\+\+|#)?/g;
const SKIP = new Set("a an and are at by for from in is it its of on or that the to was were with not".split(" "));
const stem = (w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
const words = (text) => [...text.toLowerCase().matchAll(WORD)].map((m) => ({ term: stem(m[0]), at: m.index, end: m.index + m[0].length }));
const docs = PROJECTS.map((p) => {
  const tf = new Map(); let length = 0;
  const add = (text, weight) => { for (const w of words(text)) if (!SKIP.has(w.term)) { tf.set(w.term, (tf.get(w.term) ?? 0) + weight); length += weight; } };
  add(p.title, TITLE_WEIGHT); p.lines.forEach((l) => add(l, 1)); return { ...p, tf, length };
});
const average = docs.reduce((n, d) => n + d.length, 0) / docs.length, vocabulary = [...new Set(docs.flatMap((d) => [...d.tf.keys()]))];
// "secur" also finds "security"
const expand = (term) => new Set(vocabulary.filter((v) => v === term || (term.length > 2 && v.startsWith(term))));
export function search(query) {
  const groups = [...new Set(words(query).map((w) => w.term))].filter((t) => !SKIP.has(t)).map(expand), hits = new Set(groups.flatMap((g) => [...g]));
  const found = docs.map((d) => {
    let score = 0;
    for (const g of groups) {
      const count = (doc) => [...g].reduce((n, t) => n + (doc.tf.get(t) ?? 0), 0), tf = count(d); if (!tf) continue;
      const df = docs.filter((x) => count(x) > 0).length, idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
      score += (idf * tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * d.length) / average));
    }
    return { ...d, score };
  }).filter((d) => d.score > 0).sort((a, b) => b.score - a.score);
  return { found, hits };
}
function marked(text, hits) {
  const out = document.createDocumentFragment(); let from = 0;
  for (const w of words(text)) if (hits.has(w.term)) { out.append(text.slice(from, w.at)); const m = document.createElement("mark"); m.textContent = text.slice(w.at, w.end); out.append(m); from = w.end; }
  out.append(text.slice(from)); return out;
}
export function setupSearch(go) {
  const $ = (q) => document.querySelector(q), dialog = $("#search"), input = $("#q"), list = $("#results"), count = $("#count");
  function show() {
    const query = input.value.trim(); list.replaceChildren(); count.textContent = ""; if (!query) return;
    const { found, hits } = search(query);
    count.textContent = found.length ? `${found.length} ${found.length === 1 ? "project matches" : "projects match"}` : `No project mentions "${query}". Try a technology, such as Docker.`;
    for (const d of found) {
      const n = (l) => words(l).filter((w) => hits.has(w.term)).length, best = d.lines.filter(n).sort((a, b) => n(b) - n(a)).slice(0, 2);
      const button = document.createElement("button"), name = document.createElement("strong"); button.type = "button"; name.append(marked(d.title, hits)); button.append(name);
      for (const line of best.length ? best : d.lines.slice(0, 1)) { const s = document.createElement("span"); s.append(marked(line, hits)); button.append(s); }
      button.addEventListener("click", () => { dialog.close(); go(d.stop); }); const li = document.createElement("li"); li.append(button); list.append(li);
    }
  }
  const open = (text = "") => { input.value = text; show(); if (!dialog.open) dialog.showModal(); input.focus(); };
  input.addEventListener("input", show); $("#search form").addEventListener("submit", (e) => { e.preventDefault(); show(); });
  $("#open-search").addEventListener("click", () => open()); $("#close-search").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  document.querySelectorAll("[data-try]").forEach((b) => b.addEventListener("click", () => open(b.textContent)));
  return open;
}
