/** Shared local-tool navigation. Shadow DOM keeps gallery and Foundry styles isolated. */
const make = (tag, text, attrs = {}) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
};

export class NeuroShell extends HTMLElement {
  connectedCallback() {
    if (this.root) return;
    this.root = this.attachShadow({ mode: "open" });
    const tokens = make("link", "", { rel: "stylesheet", href: "/_shell/tokens.css" });
    const style = make("style", `
      :host{all:initial;display:block;flex:none;position:relative;isolation:isolate;min-width:0;color:var(--ds-text,#edf0ea);background:var(--ds-bg,#15191c);font:14px/1.5 var(--ds-sans,system-ui);color-scheme:dark}
      *{box-sizing:border-box}header{padding:12px 20px;border-bottom:1px solid var(--ds-line,#465257)}
      .top{display:flex;align-items:center;flex-wrap:wrap;gap:12px 24px}.brand{font:600 14px/1.5 var(--ds-mono,monospace);color:var(--ds-mint,#a6cbb7)}
      nav{display:flex;flex-wrap:wrap;gap:4px 8px;min-width:0}nav[aria-label='Pracownia grafik']{margin-top:8px}
      a,button{display:inline-block;font:inherit;line-height:1.5;color:var(--ds-text,#edf0ea);background:var(--ds-panel,#1c2125);border:1px solid transparent;border-radius:3px;text-decoration:none;padding:5px 9px;cursor:pointer}
      a:hover,button:hover{border-color:var(--ds-muted,#a4afaf)}a[aria-current]{color:var(--ds-mint,#a6cbb7);border-color:var(--ds-mint,#a6cbb7)}
      :focus-visible{outline:2px solid var(--ds-mint,#a6cbb7);outline-offset:3px}button:disabled{cursor:wait;opacity:.7}
      .status{display:flex;gap:8px 18px;flex-wrap:wrap;margin-top:8px;font:13px/1.5 var(--ds-mono,monospace);color:var(--ds-muted,#a4afaf)}
      .status:empty{display:none}.service{display:inline-flex;align-items:center;gap:6px}.dot{width:7px;height:7px;border-radius:50%;background:var(--ds-muted,#a4afaf)}
      .up{background:var(--ds-mint,#a6cbb7)}.warn{background:var(--ds-gold,#cfb586)}.message{color:var(--ds-red,#efa99d);margin:6px 0 0}.message:empty{display:none}
      @media(max-width:600px){header{padding:10px}.top{display:block}.brand{display:none}nav,.status{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}a,button{padding:6px 8px;flex:none;white-space:nowrap}.status{white-space:nowrap}.status>span{flex:none}}
    `);
    const header = make("header");
    const top = make("div", "", { class: "top" });
    this.primary = make("nav", "", { "aria-label": "Narzędzia projektu" });
    top.append(make("span", "NEUROSHIMA", { class: "brand" }), this.primary);
    this.graphics = make("nav", "", { "aria-label": "Pracownia grafik" });
    this.status = make("div", "", { class: "status", "aria-label": "Stan usług" });
    this.message = make("p", "", { class: "message", role: "status" });
    header.append(top, this.graphics, this.status, this.message);
    this.root.append(tokens, style, header);
    this.resize = new ResizeObserver(() => {
      for (const nav of [this.primary, this.graphics]) {
        const active = nav.querySelector("[aria-current]");
        if (!active || nav.scrollWidth <= nav.clientWidth) continue;
        const box = active.getBoundingClientRect(), frame = nav.getBoundingClientRect();
        if (box.left < frame.left || box.right > frame.right) nav.scrollLeft += box.left - frame.left;
      }
    });
    this.resize.observe(this);
    this.refresh = this.refresh.bind(this);
    this.visibility = () => { if (!document.hidden) this.refresh(); };
    document.addEventListener("visibilitychange", this.visibility);
    window.addEventListener("focus", this.refresh);
    this.timer = setInterval(this.visibility, 6000);
    this.refresh();
  }

  disconnectedCallback() {
    clearInterval(this.timer);
    this.resize?.disconnect();
    document.removeEventListener("visibilitychange", this.visibility);
    window.removeEventListener("focus", this.refresh);
  }

  async api(route, options) {
    const response = await fetch(route, { ...options, signal: AbortSignal.timeout(10000) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? `Błąd ${response.status}`);
    return data;
  }

  async refresh() {
    if (this.loading) return;
    this.loading = true;
    try {
      const context = await this.api("/_shell/context.json");
      const signature = JSON.stringify(context.tabs);
      if (signature !== this.tabsSignature) {
        this.tabsSignature = signature;
        this.primary.replaceChildren(); this.graphics.replaceChildren();
        const current = location.pathname === "/index.html" ? "/" : location.pathname;
        for (const tab of context.tabs) {
          const node = tab.action ? make("button", tab.label, { type: "button" }) : make("a", tab.label, { href: tab.href });
          if (tab.action) node.addEventListener("click", () => this.startGraphics(node));
          else {
            const target = new URL(tab.href);
            if (!tab.overview && target.origin === location.origin && (current === target.pathname || (target.pathname !== "/" && target.pathname.endsWith("/") && current.startsWith(target.pathname)) || (tab.home && current !== "/review"))) node.setAttribute("aria-current", "page");
          }
          (tab.group === "hub" ? this.primary : this.graphics).append(node);
        }
        this.primary.hidden = !this.primary.children.length;
        this.graphics.hidden = !this.graphics.children.length;
      }
      const statusSignature = JSON.stringify(context.status);
      if (statusSignature !== this.statusSignature) {
        this.statusSignature = statusSignature;
        this.status.replaceChildren();
        const s = context.status;
        if (s) {
          for (const [label, value] of [["Kampania", s.campaign], ["Poligon", s.poligon]]) {
            const active = value?.active, reachable = value?.reachable;
            const dot = make("i", "", { class: `dot ${active ? "up" : reachable ? "warn" : ""}`, "aria-hidden": "true" });
            const row = make("span", "", { class: "service" });
            row.append(dot, `${label}: ${active ? value.world ?? "działa" : reachable ? "konfiguracja" : "wyłączona"}`);
            this.status.append(row);
          }
          const chrome = make("span", "", { class: "service" });
          chrome.append(make("i", "", { class: `dot ${s.chrome?.up ? "up" : ""}`, "aria-hidden": "true" }), `Chrome: ${s.chrome?.up ? "dostępny" : "niedostępny"}`);
          this.status.append(chrome, make("span", `Tryb: ${s.mode?.mode === "runtime" ? "sesja" : "rozwój"}${s.freeze?.frozen ? " · kampania zamrożona" : ""}`));
          if (s.revision) this.status.append(make("span", `Kod: ${s.revision.slice(0, 8)}`, { title: "Wersja przy uruchomieniu pulpitu; lokalne zmiany mogą być nowsze" }));
        }
      }
      if (!this.starting) this.message.textContent = "";
    } catch { this.message.textContent = "Nie można odświeżyć stanu narzędzi. Spróbuj odświeżyć stronę."; }
    finally { this.loading = false; }
  }

  async startGraphics(button) {
    this.starting = true; button.disabled = true;
    this.message.textContent = "Uruchamianie pracowni grafik…";
    try {
      const { token } = await this.api("/api/session");
      let job = await this.api("/api/jobs", { method: "POST", headers: { "content-type": "application/json", "x-hub-token": token }, body: JSON.stringify({ action: "graphics-start" }) });
      const deadline = Date.now() + 30000;
      while (job.state === "running" && Date.now() < deadline) {
        await new Promise(resolve => setTimeout(resolve, 200));
        job = await this.api(`/api/jobs/${job.id}`);
      }
      if (job.state !== "passed" || !job.result?.href) throw new Error(job.result?.error ?? "Pracownia jeszcze nie jest gotowa. Sprawdź operacje na pulpicie.");
      location.assign(job.result.href);
    } catch (error) { this.message.textContent = error.message; }
    finally { this.starting = false; button.disabled = false; }
  }
}

if (!customElements.get("neuro-shell")) customElements.define("neuro-shell", NeuroShell);
if (!document.querySelector("neuro-shell")) document.body.prepend(document.createElement("neuro-shell"));
