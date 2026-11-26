const $ = selector => document.querySelector(selector);
let model, token, activeJob = null, loading = false;
const fmt = value => value ? new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "Nieznana data";
const actionNames = { doctor: "FVTT doctor", "campaign-start": "Uruchom kampanię", "poligon-open": "Otwórz rolę na Poligonie", "poligon-findings": "Eksportuj uwagi z Poligonu", "graphics-start": "Otwórz pracownię grafik" };
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "disabled") node.disabled = value;
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) if (child !== undefined && child !== null) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return node;
}
const empty = text => el("p", { class: "empty", text });
const badge = state => el("span", { class: `badge ${state === "passed" || state === "running" ? "good" : state === "failed" || state === "invalid" ? "bad" : state === "unfinished" || state === "refused" ? "warn" : ""}`, text: ({ passed: "Zaliczone", failed: "Błąd", invalid: "Nieczytelne", unfinished: "Niedokończone", running: "Działa", refused: "Odmowa", export: "Zapisany eksport", unknown: "Nieznane" })[state] ?? state });
const rawDetails = (label, value) => el("details", {}, el("summary", { text: label }), el("pre", { text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }));

async function api(route, options) {
  const response = await fetch(route, { ...options, headers: { ...(options?.body ? { "content-type": "application/json", "x-hub-token": token } : {}), ...options?.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? `Błąd żądania (${response.status})`);
  return data;
}
function notice(text) { $("#notice").textContent = text; $("#notice").hidden = !text; }
function openDetail(kind, ...children) { $("#detail-kind").textContent = kind; $("#detail-content").replaceChildren(...children.filter(child => child !== null && child !== undefined)); if (!$("#detail").open) $("#detail").showModal(); }
function setBadge(selector, text, style = "") { const node = $(selector); node.textContent = text; node.className = `badge ${style}`; }
function availability() {
  if (!model) return;
  const runtime = model.mode?.mode === "runtime", frozen = !!model.freeze?.frozen, chrome = model.chrome.up;
  for (const button of document.querySelectorAll("[data-action]")) {
    const action = button.dataset.action;
    button.disabled = !!activeJob || (action === "campaign-start" && (runtime || frozen || !model.profiles.campaign.configured)) || (["poligon-open", "poligon-findings"].includes(action) && !chrome);
    let hint = "";
    if (["poligon-open", "poligon-findings"].includes(action) && !chrome) hint = "Debugowanie Chrome jest niedostępne. Uruchom Chrome własnym skrótem.";
    if (action === "poligon-open" && runtime && (!model.profiles.poligon.active || model.profiles.poligon.world !== "poligon" || $("#seat").value !== "Gamemaster")) { button.disabled = true; hint = "Podczas sesji MG może zalogować się do działającego Poligonu."; }
    if (action === "campaign-start" && (runtime || frozen)) hint = runtime ? "Uruchamianie serwerów jest wyłączone podczas sesji." : "Kampania jest zamrożona.";
    button.title = hint;
  }
}
function renderServices() {
  const campaign = model.profiles.campaign, poligon = model.profiles.poligon;
  setBadge("#mode", model.mode?.mode === "runtime" ? "Sesja" : "Rozwój", model.mode?.mode === "runtime" ? "warn" : "");
  setBadge("#campaign-state", campaign.active ? "Działa" : campaign.reachable ? "Konfiguracja" : "Wyłączona", campaign.active ? "good" : "");
  $("#campaign-description").textContent = campaign.active ? `Świat · ${campaign.world}` : campaign.configured ? "Kampania jest gotowa do uruchomienia." : "Profil kampanii wymaga konfiguracji.";
  const campaignControl = campaign.href ? el("a", { href: campaign.href, target: "noe-campaign", text: campaign.active ? "Otwórz kampanię" : "Otwórz konfigurację Foundry" }) : el("button", { "data-action": "campaign-start", text: "Uruchom kampanię", disabled: !campaign.configured });
  const campaignKey = JSON.stringify([campaign.href, campaign.configured]);
  if ($("#campaign-controls").dataset.state !== campaignKey) { $("#campaign-controls").replaceChildren(campaignControl); $("#campaign-controls").dataset.state = campaignKey; }
  const clone = poligon.active && poligon.world !== "poligon";
  setBadge("#poligon-state", clone ? "Działa klon" : poligon.active ? "Działa" : "Wyłączona", clone ? "warn" : poligon.active ? "good" : "");
  $("#poligon-description").textContent = !model.chrome.up ? "Chrome niedostępny · raporty i galerie działają." : clone ? "Otwarty jest klon kampanii. Przełączenie przywróci Poligon." : "Stanowiska, role i miejsce na eksperymenty.";
  $("#poligon-open").textContent = clone ? "Przełącz na Poligon" : poligon.active ? "Otwórz rolę" : "Uruchom i otwórz";
  $("#service-strip").replaceChildren(...["sandbox", "release"].map(name => el("span", { class: "service-item" }, el("i", { class: `dot ${model.profiles[name].active ? "good" : ""}`, "aria-hidden": "true" }), `${name === "sandbox" ? "Piaskownica agenta" : "Piaskownica wydania"} · ${model.profiles[name].active ? "działa" : "wyłączona"}`)), el("span", { class: "service-item" }, el("i", { class: `dot ${model.chrome.up ? "good" : "bad"}`, "aria-hidden": "true" }), `Debugowanie Chrome · ${model.chrome.up ? "dostępny" : "niedostępny"}`));
  $("#footer-state").textContent = model.freeze?.frozen ? "Kampania jest zamrożona." : model.revision ? `Kod przy uruchomieniu · ${model.revision.slice(0, 8)}` : "Lokalne narzędzia";
}
function destinationRow(entry) {
  const attrs = { class: `destination-row ${entry.available ? "" : "missing"}` };
  const node = entry.href ? el("a", { ...attrs, href: entry.href, ...(entry.kind === "gallery" ? { target: "_blank", rel: "noopener" } : {}) }) : el("button", { ...attrs, disabled: !entry.available, "data-document": entry.id });
  node.append(el("span", { class: "destination-icon", "aria-hidden": "true", text: entry.kind === "gallery" ? "▧" : "≡" }), el("span", { class: "destination-copy" }, el("strong", { text: entry.label }), el("small", { text: entry.available ? entry.group ?? "Narzędzia" : "Brak wygenerowanych plików" })));
  if (!entry.available) { node.setAttribute("aria-disabled", "true"); if (node.tagName === "A") node.removeAttribute("href"); }
  return node;
}
function renderDestinations() {
  const query = $("#search").value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replaceAll("ł", "l");
  const signature = JSON.stringify([query, model.destinations]);
  if ($("#destination-list")._signature === signature) return;
  $("#destination-list")._signature = signature;
  const matches = model.destinations.filter(e => `${e.label} ${e.group} ${e.path}`.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replaceAll("ł", "l").includes(query));
  $("#gallery-count").textContent = String(matches.length).padStart(2, "0");
  const current = matches.filter(e => !e.historical && e.kind === "gallery"), refs = matches.filter(e => e.kind !== "gallery"), history = matches.filter(e => e.historical && e.kind === "gallery");
  const nodes = current.map(destinationRow);
  if (refs.length) { const details = el("details", { ...(query ? { open: "" } : {}) }, el("summary", { text: `Materiały i notatki (${refs.length})` }), ...refs.map(destinationRow)); nodes.push(details); }
  if (history.length) nodes.push(el("details", { ...(query ? { open: "" } : {}) }, el("summary", { text: `Wcześniejsze przeglądy i zrzuty (${history.length})` }), ...history.map(destinationRow)));
  $("#destination-list").replaceChildren(...(nodes.length ? nodes : [empty("Nie znaleziono galerii ani materiału.")]));
}
function reportCard(report) {
  const kind = report.kind === "e2e" ? "E2E" : report.kind === "release" ? report.fullGate ? "Pełne sprawdzenie wydania" : report.ci ? "Sprawdzenie CI" : "Częściowe sprawdzenie wydania" : "Uwagi z Poligonu";
  return el("button", { class: "report-card", "data-report": report.id }, el("span", { class: "report-top" }, el("strong", { text: kind }), badge(report.state)), el("div", { class: "report-meta", text: `${fmt(report.at)}${report.total !== undefined ? ` · ${report.passed}/${report.total} ${report.kind === "e2e" ? "zestawów" : "kroków"}` : ""}` }), el("div", { class: "report-scope", text: report.scope?.slice(0, 6).join(" · ") || report.label }), el("div", { class: "report-provenance", text: report.kind === "findings" ? "Zapisany eksport · odśwież, aby pobrać bieżące uwagi" : report.commit ? `Commit ${report.commit.slice(0, 8)}${report.commit !== model.revision ? " · różni się od bieżącego HEAD" : " · bez identyfikacji lokalnych zmian"}` : "Nieznana wersja kodu · zapisany wynik" }));
}
function renderReports() {
  const filter = $("#report-filter").value;
  const signature = JSON.stringify([filter, model.reports, model.revision]);
  if ($("#report-list")._signature === signature) return;
  $("#report-list")._signature = signature;
  const items = filter === "recent" ? [model.latest.e2e, model.latest.release, model.latest.findings].filter(Boolean) : model.reports.filter(r => r.kind === filter).slice(0, 40);
  $("#report-list").replaceChildren(...(items.length ? items.map(reportCard) : [empty("Brak zapisanego raportu w tej kategorii.")]));
}
function renderDoctor() {
  const diagnostic = model.diagnostics;
  if (!diagnostic) return;
  if ($("#doctor-content")._checkedAt === diagnostic.at) return;
  $("#doctor-content")._checkedAt = diagnostic.at;
  const data = diagnostic.data;
  const messages = [...(data.problems ?? []), ...(data.hints ?? [])];
  if (data.error) messages.unshift(data.error);
  $("#doctor-content").replaceChildren(el("p", { class: "doctor-stamp", text: `Sprawdzono ${fmt(diagnostic.at)} · ${data.install?.foundry ? `Foundry ${data.install.foundry}` : "diagnostyka"}` }), messages.length ? el("div", { class: "doctor-lines" }, ...messages.map(text => el("p", { class: "doctor-line", text }))) : empty("Diagnostyka nie wykazała problemów."), rawDetails("Pełny wynik diagnostyki", data));
}
function renderJobs() {
  const jobs = model.jobs ?? [];
  $("#jobs").replaceChildren(...(jobs.length ? jobs.slice(0, 8).map(job => el("div", { class: "job-row" }, el("div", {}, el("button", { "data-job": job.id, text: actionNames[job.action] ?? job.action }), el("small", { text: fmt(job.startedAt) })), badge(job.state))) : [empty("Nie uruchomiono jeszcze operacji z tego pulpitu.")]));
  activeJob = jobs.find(j => j.state === "running")?.id ?? null;
}
async function refresh() {
  if (loading) return;
  loading = true;
  try {
    model = await api("/api/overview");
    document.title = model.title;
    if (model.subtitle) $("#subtitle").textContent = model.subtitle;
    $("#last-update").textContent = `Usługi sprawdzono ${new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", timeStyle: "short" }).format(new Date(model.at))}`;
    renderServices(); renderDestinations(); renderReports(); renderDoctor(); renderJobs(); availability();
  } catch (error) { notice(`Nie udało się odświeżyć pulpitu: ${error.message}. Widoczne są poprzednie wyniki.`); }
  finally { loading = false; }
}
async function showReport(id) {
  try {
    const report = await api(`/api/reports/${id}`);
    if (report.text !== undefined) return openDetail("POLIGON · ZAPISANE UWAGI", el("h2", { text: report.label }), el("p", { class: "report-meta", text: `Eksport zapisano ${fmt(report.at)}` }), el("pre", { text: report.text }));
    const nodes = [el("h2", { text: report.label }), el("div", { class: "detail-summary" }, badge(report.state), el("span", { class: "report-meta", text: fmt(report.at) })), el("p", { class: "report-provenance", text: report.commit ? `Zapisany commit ${report.commit}` : "Raport nie zawiera wersji sprawdzonego kodu." })];
    if (report.error) nodes.push(empty(report.error));
    if (report.data?.boot) nodes.push(rawDetails("Diagnostyka uruchomienia klienta", report.data.boot));
    for (const suite of report.data?.suites ?? report.data?.steps ?? []) {
      const section = el("section", { class: "suite" }, el("div", { class: "suite-heading" }, el("strong", { text: suite.name }), badge(suite.skipped ? "Pominięte" : suite.ok ? "passed" : "failed")));
      if (suite.ms !== undefined) section.append(el("p", { class: "report-meta", text: `${(suite.ms / 1000).toFixed(1)} s` }));
      if (suite.error) section.append(el("p", { class: "report-scope", text: typeof suite.error === "string" ? suite.error : suite.error.message ?? JSON.stringify(suite.error) }));
      for (const key of ["steps", "problems", "hint", "notes", "consoleErrors", "seedConsoleErrors", "lateConsoleErrors", "compat"]) if (suite[key] && (typeof suite[key] !== "object" || Object.keys(suite[key]).length)) section.append(rawDetails(key.replace(/([A-Z])/g, " $1"), suite[key]));
      nodes.push(section);
    }
    if (report.artifacts?.length) nodes.push(el("h3", { text: "Wyniki" }), el("div", { class: "artifacts" }, ...report.artifacts.map(a => el("a", { class: "artifact", href: a.href, target: "_blank", rel: "noopener" }, /\.(png|jpe?g|webp)$/i.test(a.label) && a.available ? el("img", { src: a.href, alt: a.label, loading: "lazy" }) : null, el("small", { text: a.label })))));
    if (report.data) nodes.push(rawDetails("Pełny raport JSON", report.data));
    openDetail(report.kind.toUpperCase(), ...nodes);
  } catch (error) { notice(error.message); }
}
async function runAction(button) {
  if (!token) return notice("Sesja pulpitu się wczytuje. Spróbuj za chwilę.");
  const action = button.dataset.action, params = {};
  if (action === "graphics-start" && model.graphics?.href) { window.open(new URL(button.dataset.target ?? "", model.graphics.href).href, "noe-graphics"); return; }
  if (action === "poligon-open") {
    params.seat = $("#seat").value;
    if (model.profiles.poligon.active && model.profiles.poligon.world !== "poligon") {
      if (!window.confirm("Przełączyć z klonu kampanii na Poligon? Serwer Poligonu uruchomi się ponownie. Obecność innych osób nadal blokuje restart.")) return;
      params.switchWorld = true;
    }
  }
  const target = button.dataset.target;
  let popup;
  if (action === "graphics-start" || action === "campaign-start") popup = window.open("about:blank", action === "graphics-start" ? "noe-graphics" : "noe-campaign");
  try {
    notice("");
    const job = await api("/api/jobs", { method: "POST", body: JSON.stringify({ action, params }) });
    activeJob = job.id; availability();
    notice(`${actionNames[action]} trwa. Możesz dalej korzystać z pulpitu.`);
    let current = job;
    while (current.state === "running") { await new Promise(resolve => setTimeout(resolve, 750)); current = await api(`/api/jobs/${job.id}`); }
    const success = current.state === "passed";
    const href = current.result?.href;
    if (success && href && popup) { popup.location.href = action === "graphics-start" ? new URL(target ?? "", href).href : href; popup = null; }
    if (success && href && !popup) { /* The result remains available through Operations if a browser blocks its window. */ }
    notice(success ? `${actionNames[action]} zakończono.` : [current.result?.error ?? `${actionNames[action]} zakończono z uwagami.`, current.result?.hint].filter(Boolean).join(" "));
    if (action === "doctor" && !success) notice("Diagnostyka zakończona z uwagami. Sprawdź FVTT doctor poniżej.");
  } catch (error) { notice(error.message); }
  finally { if (popup && popup.location.href === "about:blank") popup.close(); activeJob = null; await refresh(); }
}

document.addEventListener("click", async event => {
  const action = event.target.closest("[data-action]"); if (action && !action.disabled) return runAction(action);
  const report = event.target.closest("[data-report]"); if (report) return showReport(report.dataset.report);
  const doc = event.target.closest("[data-document]"); if (doc && !doc.disabled) { try { const data = await api(`/api/documents/${doc.dataset.document}`); openDetail("MATERIAŁY", el("h2", { text: data.label }), el("pre", { text: data.text })); } catch (error) { notice(error.message); } }
  const job = event.target.closest("[data-job]"); if (job) { try { const data = await api(`/api/jobs/${job.dataset.job}`); openDetail("OPERACJA", el("h2", { text: actionNames[data.action] ?? data.action }), badge(data.state), data.result?.href ? el("a", { href: data.result.href, target: "_blank", rel: "noopener", class: "destination-row", text: "Otwórz wynik" }) : null, rawDetails("Wynik", data.result ?? "Operacja trwa…"), rawDetails("Wynik polecenia", data.progress ?? "")); } catch (error) { notice(error.message); } }
});
$("#close-detail").addEventListener("click", () => $("#detail").close());
$("#detail").addEventListener("click", event => { if (event.target === $("#detail")) { const box = $("#detail").getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) $("#detail").close(); } });
$("#search").addEventListener("input", () => model && renderDestinations());
$("#report-filter").addEventListener("change", () => model && renderReports());
$("#seat").addEventListener("change", availability);
$("#today").textContent = new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", day: "numeric", month: "long", year: "numeric" }).format(new Date());
try { ({ token } = await api("/api/session")); } catch (error) { notice(error.message); }
await refresh();
setInterval(() => { if (!document.hidden) refresh(); }, 6000);
