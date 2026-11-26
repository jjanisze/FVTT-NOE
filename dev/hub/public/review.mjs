// The hub's review page (PLAN_przeglad.md §3.6): queue on the left, the record beside its rulebook pages, five verdict keys.
const $ = selector => document.querySelector(selector);
const STATE_LABEL = { nowe: "nowe", ok: "ok", "do poprawy": "do poprawy", "pytanie-autor": "→ autor", "pytanie-MG": "→ MG", pominięte: "pominięte", nieaktualne: "nieaktualne" };
const EMBEDDED = { "actors.items": "przedmioty", "items.effects": "efekty", "actors.items.effects": "efekty", "tables.results": "wyniki tabeli" };
let token, meta, rows = [], index = -1, current = null, loadSeq = 0;
const state = { wave: "", kind: "", state: "todo", q: "" };

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === "class") node.className = v; else if (k === "text") node.textContent = v; else node.setAttribute(k, v); }
  for (const c of children.flat()) if (c !== null && c !== undefined) node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return node;
}
async function api(route, body) {
  const response = await fetch(route, body ? { method: "POST", headers: { "content-type": "application/json", "x-hub-token": token }, body: JSON.stringify(body) } : undefined);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? `Błąd ${response.status}`);
  return data;
}
const slugClass = s => s.replace(/[^\p{L}\d]+/gu, "-");
/** Text in a flex row: adjacent text nodes merge into one item, so each piece gets its own element. */
const piece = x => x instanceof Node ? x : el("span", { text: x });
const badge = s => el("span", { class: `st st-${slugClass(s)}`, text: STATE_LABEL[s] ?? s });
function flash(text, bad = false) { const n = $("#rv-save"); n.textContent = text; n.className = `rv-save${bad ? " bad" : ""}`; }

/** Pack descriptions are module-authored HTML; still, nothing executable reaches this page. */
function clean(html) {
  const doc = new DOMParser().parseFromString(html || "", "text/html");
  doc.querySelectorAll("script,style,iframe,object,embed,link,meta,form").forEach(n => n.remove());
  for (const n of doc.querySelectorAll("*")) for (const a of [...n.attributes]) if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name);
  const box = el("div", { class: "desc" });
  box.append(...doc.body.childNodes);
  return box;
}

function renderWaves() {
  const box = $("#rv-waves");
  const all = el("button", { class: `rv-wave ${state.wave === "" ? "on" : ""}`, type: "button" }, "wszystkie ", el("b", { text: `${meta.summary.total - meta.summary.states.nowe}/${meta.summary.total}` }));
  all.onclick = () => { state.wave = ""; $("#f-wave").value = ""; load(); };
  box.replaceChildren(all, ...meta.waves.filter(w => meta.summary.waves[w]).map(w => {
    const s = meta.summary.waves[w], seen = s.total - s.nowe;
    const b = el("button", { class: `rv-wave ${state.wave === w ? "on" : ""}`, type: "button", title: `${w}: ${seen} z ${s.total} obejrzanych` }, `${w} `, el("b", { text: `${seen}/${s.total}` }), el("i", {}, el("u", { style: `width:${s.total ? Math.round(100 * seen / s.total) : 0}%` })));
    b.onclick = () => { state.wave = w; $("#f-wave").value = w; load(); };
    return b;
  }));
}
function renderWaiting() {
  const box = $("#rv-waiting");
  box.hidden = !meta.waiting.length;
  if (!meta.waiting.length) return;
  box.replaceChildren(el("h2", { text: `Twoje pytania z poprzedniej sesji (${meta.waiting.length}) — decyzja MG` }),
    ...meta.waiting.map(w => { const b = el("button", { type: "button", title: w.id, text: w.title.slice(0, 60) }); b.onclick = () => openById(w.id); return b; }));
}
function renderList() {
  $("#rv-count").textContent = `${rows.length} pozycji`;
  $("#rv-list").replaceChildren(...rows.map((r, i) => {
    const b = el("button", { class: `rv-row ${i === index ? "on" : ""}`, type: "button", "data-i": i }, el("span", { class: "t", text: r.title }), el("small", {}, piece(r.wave), piece(r.group), badge(r.state)));
    b.onclick = () => select(i);
    return el("li", {}, b);
  }));
  $("#rv-list").querySelector(".on")?.scrollIntoView({ block: "nearest" });
}

async function load(keepId) {
  const params = new URLSearchParams({ wave: state.wave, kind: state.kind, state: state.state, q: state.q });
  const data = await api(`/api/review/queue?${params}`);
  meta = data; rows = data.rows;
  index = keepId ? rows.findIndex(r => r.id === keepId) : -1;
  renderWaves(); renderWaiting(); renderList();
  if (index < 0 && rows.length && !keepId) select(0); else if (!rows.length) $("#rv-detail").replaceChildren(el("p", { class: "empty", text: "Nic do obejrzenia w tym widoku. 🎉" }));
}

async function openById(id) {
  const at = rows.findIndex(r => r.id === id);
  if (at >= 0) return select(at);
  index = -1; renderList(); await show(id);
}
async function select(i) { index = Math.max(0, Math.min(rows.length - 1, i)); renderList(); if (rows[index]) await show(rows[index].id); }

function sourceColumn(source) {
  const body = el("div", { class: "body" });
  if (!source.available) body.append(el("p", { class: "rv-note-off", text: "Tekst NOE niedostępny: ustaw NOE_DIR albo „hub.noe” w lokalnej konfiguracji fvtt. Nic z niego nie trafia do repozytorium." }));
  else if (source.pages.length) for (const p of source.pages) body.append(el("section", { class: "rv-page" }, el("h4", { text: `s. ${p.page}` }), ...p.parts.map(x => el("div", {}, el("div", { class: "where", text: x.where }), el("pre", { text: x.text })))));
  else if (source.candidates.length) {
    body.append(el("p", { class: "rv-note-off", text: "Brak numeru strony przy pozycji — strony, na których pada ta nazwa (kliknij, by zobaczyć):" }));
    for (const c of source.candidates) {
      const b = el("button", { class: "rv-cand", type: "button" }, el("b", { text: `s. ${c.page}` }), "  …", c.snippet, "…");
      b.onclick = async () => { const s = await api(`/api/review/noe?ref=${encodeURIComponent(`s. ${c.page}`)}`); body.replaceChildren(...sourceColumn(s).children[1].childNodes); };
      body.append(b);
    }
  } else body.append(el("p", { class: "rv-note-off", text: "Pozycja bez źródła w podręczniku (warstwa RAI / WKK, albo brak numeru strony — PLAN_przeglad §3.4)." }));
  return el("section", { class: "rv-col" }, el("h3", { text: "Podręcznik (NOE)" }), body);
}
function moduleColumn(record) {
  const body = el("div", { class: "body" });
  if (record.format === "pack") {
    body.append(el("p", { class: "rv-note-off", text: `${record.type ?? ""}` }), clean(record.html));
    for (const e of record.embedded ?? []) body.append(el("p", { class: "rv-note-off", text: `${EMBEDDED[e.kind] ?? e.kind}: ${e.names.join(", ")}` }));
    body.append(el("details", {}, el("summary", { text: "dane (system, efekty)" }), el("pre", { text: JSON.stringify(record.data, null, 1) })));
  } else body.append(el("pre", { text: record.text || "(brak treści)" }));
  return el("section", { class: "rv-col" }, el("h3", { text: "Moduł — co zobaczy gracz" }), body);
}

/* ---- Probes: a script to perform in the Poligon, so the card names the station and opens it. ---- */
const LAYER_HELP = { NOE: "oceń względem podręcznika", RAI: "odczyt zasady (RAI)", WKK: "zasada wariantu Kobalt (WKK)", VETO: "weto MG z planu modułu" };
const stationRuns = new Map(); // station id → { state: running | passed | failed, text, stale }

function stationControl(record) {
  const run = stationRuns.get(record.station);
  const go = el("button", { type: "button", class: "rv-go-btn",
    title: "Poligon sam ustawia scenę, postaci i miejsca graczy tego stanowiska (jak [Idź] w panelu); wystartuje, jeśli stoi. Klawisz G." },
    el("kbd", { text: "G" }), `▶ Otwórz stanowisko: ${record.stationName}`);
  go.disabled = run?.state === "running";
  go.onclick = () => openStation(record.station, record.stationName);
  const box = el("div", { class: "rv-go", id: "rv-go" }, go,
    el("p", { class: `rv-go-status${run?.state === "failed" ? " bad" : ""}`, role: "status", text: run?.text ?? "Poligon wystartuje sam, jeśli jeszcze nie działa." }));
  if (run?.state === "passed") {
    const again = el("button", { type: "button", class: "rv-go-again", title: "Zastępuje dokumenty tego stanowiska świeżymi (próby zużywają stan). Werdykty zostają." },
      run.stale ? "↻ Zbuduj od nowa (stare)" : "↻ Zbuduj od nowa");
    again.onclick = () => { if (window.confirm(`Zbudować ${record.stationName} od nowa? Jego dokumenty w Poligonie zostaną zastąpione; werdykty zostają.`)) openStation(record.station, record.stationName, true); };
    box.append(again);
  }
  return box;
}
function refreshGo() { const box = $("#rv-go"); if (box && current?.record?.station) box.replaceWith(stationControl(current.record)); }

async function openStation(station, name, rebuild = false) {
  if (stationRuns.get(station)?.state === "running") return;
  const set = (state, text, extra = {}) => { stationRuns.set(station, { state, text, ...extra }); refreshGo(); };
  set("running", rebuild ? `Buduję ${name} od nowa…` : `Otwieram ${name} w Poligonie… Gdy Poligon stoi albo stanowisko nigdy nie było budowane, trwa to dłużej.`);
  try {
    let job = await api("/api/jobs", { action: "poligon-go", params: { station, ...(rebuild ? { rebuild: true } : {}) } });
    while (job.state === "running") { await new Promise(resolve => setTimeout(resolve, 750)); job = await api(`/api/jobs/${job.id}`); }
    const r = job.result ?? {};
    if (job.state !== "passed") return set("failed", [r.error ?? "Nie udało się otworzyć stanowiska.", r.hint].filter(Boolean).join(" "));
    const built = r.rebuilt ? "zbudowane od nowa" : r.before?.state === "never" ? "zbudowane teraz" : r.before?.state === "stale" ? `zbudowane na starszym commicie ${String(r.before.commit ?? "").slice(0, 7)}` : "bez przebudowy";
    const parts = [`${name} jest na ekranie MG w Poligonie`, r.scene && `scena „${r.scene}”`, built, r.now?.missing && `braki w budowie: ${r.now.missing} (Karta prób)`, r.now?.error && `błąd budowy: ${r.now.error}`];
    set("passed", `${parts.filter(Boolean).join(" · ")}.`, { stale: r.before?.state === "stale" && !r.rebuilt });
  } catch (error) { set("failed", error.message); }
}

function probeColumn(record) {
  const body = el("div", { class: "body" },
    el("p", { class: "rv-label", text: "Co ocenić" }), el("p", { class: "rv-probe-title", text: record.title }),
    el("p", { class: "rv-label", text: "Jak" }), el("p", { class: "rv-probe-how", text: record.how || "Wykonaj to, co opisuje tytuł próby, i oceń wynik." }),
    record.layer ? el("p", { class: "rv-note-off", text: `Warstwa ${record.layer}: ${LAYER_HELP[record.layer] ?? ""}` }) : null,
    record.station ? stationControl(record) : el("p", { class: "rv-note-off", text: "Brak stanowiska dla tej próby." }));
  return el("section", { class: "rv-col" }, el("h3", { text: "Próba — do przejścia w Poligonie" }), body);
}
function probeGuide() {
  const step = (head, text) => el("li", {}, el("b", { text: head }), ` ${text}`);
  return el("section", { class: "rv-col" }, el("h3", { text: "Jak przejść próbę" }), el("div", { class: "body" },
    el("ol", { class: "rv-steps" },
      step("Otwórz stanowisko", "(przycisk po lewej). Poligon ustawia scenę, postaci i miejsca graczy; Karta prób otwiera się obok."),
      step("Zrób to, co opisuje „Jak”,", "i oceń: czy wybory i liczby zgadzają się z podręcznikiem oraz czy dobrze się to czyta i gra."),
      step("Werdykt daj tam, gdzie stoisz:", "w panelu Poligonu (Karta prób: ✅ ❌ 💬 — zapamięta commit i dołączy Uwagę ze zrzutem) albo tutaj klawiszami 1–5. Werdykty z Poligonu trafiają tu przez review:sync."),
      step("Coś nie działa?", "Ctrl+Shift+U w Poligonie składa Uwagę z kontekstem. Gdy próby nie da się przejść: ⏭ pomiń z powodem „blokada”.")),
    el("p", { class: "rv-note-off", text: "To nie przegląd kodu ani pisanie testów — testy już są. Oceniasz to, czego test nie rozstrzyga: zgodność z Twoją lekturą i to, czy dobrze się gra." })));
}

async function show(id) {
  const seq = ++loadSeq;
  const data = await api(`/api/review/item?id=${encodeURIComponent(id)}`);
  if (seq !== loadSeq) return;
  current = data;
  const { item } = data;
  const head = el("header", { class: "rv-head" }, el("h2", { text: item.title }),
    el("div", { class: "meta" }, badge(data.state), ...[item.wave, item.layer, item.group, item.id, item.noe, data.entry && `ostatni werdykt ${data.entry.at}${data.entry.reason ? ` · ${data.entry.reason}` : ""}`].filter(Boolean).map(piece)));
  const bar = actionBar(data);
  const columns = data.record.format === "proba" ? [probeColumn(data.record), probeGuide()] : [moduleColumn(data.record), sourceColumn(data.source)];
  $("#rv-detail").replaceChildren(head, el("div", { class: "rv-cols" }, ...columns), bar);
}

const VERDICT_HELP = {
  ok: "Zgadza się z moją lekturą albo działa i dobrze się czyta. Nic więcej.",
  "do poprawy": "Błąd albo źle się czyta. Agent poprawia po sesji; pozycja wraca jako „nieaktualne” do jednego kliknięcia.",
  "pytanie-autor": "Podręcznik jest niejednoznaczny. Agent wpisze to do docs/Pytania-do-autora.md; Ty nic więcej.",
  "pytanie-MG": "Decyzja po mojej stronie, nie teraz. Wróci na górze następnej sesji; agent tego nie rusza.",
  pominięte: "Świadomie nie oceniam (powód obok). Liczy się jako pominięte, nie jako ok."
};
const REASON_HELP = {
  blokada: "nie dało się wykonać (błąd) — dodaj Uwagę ze zrzutem; wraca do kolejki, gdy treść się zmieni",
  "poza zakresem": "nie dotyczy stycznia ani bety",
  "ufam testom": "testy automatyczne to pokrywają, nie oglądam",
  inne: "inny powód — opisz w notatce"
};
function actionBar(data) {
  const stored = data.entry?.s, mk = (key, status, cls, label) => {
    const b = el("button", { class: `${cls} ${stored === status && data.state !== "nieaktualne" ? "on" : ""}`, type: "button", "data-status": status, title: VERDICT_HELP[status] }, el("kbd", { text: key }), label);
    b.onclick = () => verdict(status);
    return b;
  };
  const reason = el("select", { id: "rv-reason", "aria-label": "Powód pominięcia", title: "Powód pominięcia (tylko dla ⏭)" }, ...meta.reasons.map(r => el("option", { value: r, text: r, title: REASON_HELP[r] ?? "" })));
  reason.value = data.entry?.reason ?? "inne";
  const note = el("textarea", { id: "rv-note", placeholder: "notatka lokalna (nie trafia do repozytorium) — N", "aria-label": "Notatka" });
  note.value = data.note;
  const clear = el("button", { class: "clear", type: "button", title: "Wyczyść werdykt" }, "↩ wyczyść");
  clear.onclick = () => verdict(null);
  return el("div", { class: "rv-bar" }, el("div", { class: "btns" }, mk("1", "ok", "ok", "✅ ok"), mk("2", "do poprawy", "bad", "❌ do poprawy"), mk("3", "pytanie-autor", "ask", "❓ autor"), mk("4", "pytanie-MG", "ask", "❓ MG"), mk("5", "pominięte", "skip", "⏭ pomiń"), reason, clear), note);
}

async function verdict(status) {
  if (!current) return;
  const note = $("#rv-note")?.value ?? "";
  const payload = { id: current.item.id, status, note };
  if (status === "pominięte") payload.reason = $("#rv-reason").value;
  try {
    flash("zapisuję…");
    const result = await api("/api/review/verdict", payload);
    flash(`zapisano · ${result.state}`);
    const was = index;
    await load(state.state === "todo" ? undefined : current.item.id);
    // The saved row leaves the "do obejrzenia" list, so the next one now sits at the same position.
    if (state.state === "todo") { if (rows.length) await select(Math.min(was, rows.length - 1)); }
    else if (status && index >= 0 && index < rows.length - 1) await select(index + 1);
    else await show(current.item.id);
  } catch (error) { flash(error.message, true); }
}

document.addEventListener("keydown", event => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
  if (event.key === "Escape") { document.activeElement?.blur?.(); return; }
  if (event.key === "/" && !typing) { event.preventDefault(); $("#f-q").focus(); return; }
  if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
  const map = { 1: "ok", 2: "do poprawy", 3: "pytanie-autor", 4: "pytanie-MG", 5: "pominięte" };
  if (map[event.key]) { event.preventDefault(); verdict(map[event.key]); }
  else if (event.key.toLowerCase() === "g" && current?.record?.station) { event.preventDefault(); openStation(current.record.station, current.record.stationName); }
  else if (event.key === "ArrowRight" || event.key === "j") { event.preventDefault(); select(index + 1); }
  else if (event.key === "ArrowLeft" || event.key === "k") { event.preventDefault(); select(index - 1); }
  else if (event.key.toLowerCase() === "n") { event.preventDefault(); $("#rv-note")?.focus(); }
});

async function boot() {
  token = (await api("/api/session")).token;
  const first = await api("/api/review/queue?state=todo");
  meta = first;
  $("#f-wave").replaceChildren(el("option", { value: "", text: "wszystkie fale" }), ...first.waves.map(w => el("option", { value: w, text: `fala ${w}` })));
  $("#f-kind").replaceChildren(el("option", { value: "", text: "wszystkie rodzaje" }), ...Object.entries(first.kinds).map(([k, v]) => el("option", { value: k, text: v })));
  const hash = new URLSearchParams(location.hash.slice(1));
  state.wave = hash.get("wave") ?? "A1"; $("#f-wave").value = state.wave;
  for (const [id, key] of [["f-wave", "wave"], ["f-kind", "kind"], ["f-state", "state"]]) $(`#${id}`).addEventListener("change", e => { state[key] = e.target.value; load(); });
  let timer; $("#f-q").addEventListener("input", e => { clearTimeout(timer); timer = setTimeout(() => { state.q = e.target.value; load(); }, 200); });
  await load();
}
boot().catch(error => { $("#rv-detail").replaceChildren(el("p", { class: "empty", text: `Nie udało się wczytać przeglądu: ${error.message}` })); });
