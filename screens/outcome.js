// AI Notes — Appointment Outcome screen: patient + details, per-note AI tools.

// ─── Runtime UI state (not persisted) ───────────────────────────────────────────
let outcomeUi = { menu: null, summarizing: {}, dictating: null, flash: {}, detailsOpen: false };
let dictationTimer = null;

function resetOutcomeUi() {
  stopDictation(true);
  outcomeUi = { menu: null, summarizing: {}, dictating: null, flash: {}, detailsOpen: false };
}

// ─── Helpers ────────────────────────────────────────────────────────────────────
function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function getVisit(id) { return AppState.schedule.find(v => v.id === id) || null; }
function currentVisitId() { const p = router.getCurrentParams(); return router.getCurrentRoute() === "outcome" ? p.visitId : null; }
function visitNameLabel(v) {
  const p = getPatientById(v.patientId);
  return v.honorific ? `${v.honorific} ${p.lastName}` : `${p.firstName}`;
}
function fmtClock(iso) { return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
function fmtDateShort(iso) { return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
function fmtDuration(sec) { const m = Math.floor(sec / 60), s = Math.round(sec % 60); return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`; }
function formatLabel(key) { return (NOTE_FORMATS.find(f => f.key === key) || NOTE_FORMATS[0]).label; }

function getOutcome(visitId) {
  if (!AppState.outcomes[visitId]) {
    const notes = {};
    NOTE_SECTIONS.forEach(({ key }) => { notes[key] = { original: "", ai: null, format: "narrative", view: "original", aiSource: null, stale: false }; });
    AppState.outcomes[visitId] = { notes, saved: false };
  }
  return AppState.outcomes[visitId];
}
function noteShown(n) { return n.view === "ai" && n.ai != null ? n.ai : n.original; }
function setNoteShown(n, text) { if (n.view === "ai" && n.ai != null) n.ai = text; else { n.original = text; if (n.ai != null) n.stale = true; } }

async function copyText(text, label) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) {
    const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (_) {} ta.remove();
  }
  showToast(label || "Copied to clipboard", "success");
}

// ─── Simulated summarizer ───────────────────────────────────────────────────────
const RECORDING_DIVIDER = /^— From recording .+ —$/;
const ABBREVIATIONS = [
  [/\bpt\b/gi, "patient"], [/\bc\/o\b/gi, "complains of"], [/\bbilat\b/gi, "bilaterally"], [/\bTMs\b/g, "tympanic membranes"],
  [/\btymps\b/gi, "tympanometry"], [/\botos\b/gi, "otoscopy"], [/\baud\b/gi, "audiometry"], [/\bx(\d+)\s?mo\b/gi, "for $1 months"],
  [/\bf\/u\b/gi, "follow-up"], [/\bHA(s)?\b/g, "hearing aid$1"], [/\bw\/\b/gi, "with "], [/\bwks?\b/gi, "weeks"], [/\byr\b/gi, "year"],
  [/\bL\b/g, "left"], [/\bR\b/g, "right"], [/\bmeds\b/gi, "medications"], [/\bhx\b/gi, "history"]
];
const NAME_PATTERN = /\b(Mr|Ms|Mrs|Dr)\. [A-Z][\w'-]+/g;
const normalizeForMatch = (s) => s.replace(NAME_PATTERN, "{name}").replace(/\s+/g, " ").trim().toLowerCase();

function scriptedSummaryFor(chunk) {
  const norm = normalizeForMatch(chunk);
  for (const sec of Object.keys(NOTE_DICTATIONS)) {
    if (normalizeForMatch(NOTE_DICTATIONS[sec].text) === norm) return NOTE_DICTATIONS[sec].summaries;
  }
  for (const key of Object.keys(NOTE_SCRIPTS)) {
    const lines = NOTE_SCRIPTS[key].lines;
    for (const { key: sec } of NOTE_SECTIONS) {
      if (normalizeForMatch(rawSectionText(lines, sec)) === norm) return NOTE_SCRIPTS[key].summaries[sec];
    }
  }
  return null;
}

function heuristicSummary(text) {
  let t = text.split("\n").filter(l => !/^\[.*\]$/.test(l.trim())).map(l => l.replace(/^\s*[AP]:\s*/, "")).join(". ");
  ABBREVIATIONS.forEach(([re, rep]) => { t = t.replace(re, rep); });
  const sentences = t.split(/(?<=[.;!?])\s+|\.\s*(?=\S)|\n+/)
    .map(s => s.replace(/[.;]+$/, "").replace(/^[•\-\d.\s]+/, "").trim())
    .filter(s => s && !/\?$/.test(s) && s.split(/\s+/).length >= 3)
    .map(s => s[0].toUpperCase() + s.slice(1));
  if (!sentences.length) return null;
  const pick = (re) => sentences.filter(s => re.test(s));
  const subj = pick(/report|complain|notic|feel|says|denies|trouble|difficult|tinnitus|ring/i);
  const obj = pick(/otoscop|tympan|audiom|measure|db|wrs|test|exam|canal|threshold|data/i);
  const plan = pick(/follow|recheck|order|schedul|recommend|return|counsel|call|continue|week|month/i);
  const assess = sentences.filter(s => !subj.includes(s) && !obj.includes(s) && !plan.includes(s));
  const join = (arr, fallback) => arr.length ? arr.join(". ") + "." : fallback;
  return {
    narrative: sentences.join(". ") + ".",
    bullets: sentences,
    soap: { S: join(subj, "Not documented."), O: join(obj, "Not documented."), A: join(assess, "See objective findings."), P: join(plan, "Not documented.") },
    birp: { B: join(subj, "Not documented."), I: join(obj.concat(assess), "Not documented."), R: "Patient engaged and understood discussion.", P: join(plan, "Not documented.") }
  };
}

function summarizeText(text, format) {
  // Recording dividers stay put; each chunk between them is summarized on its own.
  const out = [];
  let buf = [];
  const flush = () => {
    const chunk = buf.join("\n").trim(); buf = [];
    if (!chunk) return;
    const s = scriptedSummaryFor(chunk) || heuristicSummary(chunk);
    out.push(s ? formatSummary(s, format) : chunk);
  };
  text.split("\n").forEach(line => {
    if (RECORDING_DIVIDER.test(line.trim())) { flush(); out.push(line.trim()); }
    else buf.push(line);
  });
  flush();
  return out.join("\n\n").replace(/(— From recording .+ —)\n\n/g, "$1\n");
}

// ─── Screen ─────────────────────────────────────────────────────────────────────
router.registerScreen("outcome", function (container, params) {
  const v = getVisit(params.visitId);
  if (!v) { container.innerHTML = `<div class="p-6 text-neutral-400">Appointment not found.</div>`; return; }
  const p = getPatientById(v.patientId);
  const prov = AppState.noteProviders.find(x => x.id === v.providerId);
  const out = getOutcome(v.id);
  const recCount = AppState.recordings.filter(r => r.patientId === v.patientId).length;
  const start = schedMinutes(v.time);

  container.innerHTML = `
    <div class="max-w-[1320px] mx-auto flex flex-col gap-5 pb-16">
      <div class="flex items-center gap-2 text-sm text-neutral-500">
        <button class="inline-flex items-center gap-1 hover:text-ink" onclick="schedDate='${v.date}';router.navigateTo('scheduler')"><i data-lucide="calendar" class="w-4 h-4"></i>Scheduler</button>
        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-neutral-300"></i>
        <span>${schedDayLabel(v.date, { weekday: "long", month: "short", day: "numeric" })}</span>
        <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-neutral-300"></i>
        <span class="text-ink font-medium">Appointment Outcome</span>
      </div>

      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div class="flex items-center gap-4">
          ${UI.avatar(p.firstName, p.lastName, "w-12 h-12 text-base")}
          <div>
            <h2 class="leading-tight">${p.firstName} ${p.lastName}</h2>
            <div class="text-sm text-neutral-500 mt-0.5 flex items-center gap-3 flex-wrap">
              <span>${v.type}</span><span class="text-neutral-300">•</span>
              <span>${schedFmtTime(start)} – ${schedFmtTime(start + v.length)}</span><span class="text-neutral-300">•</span>
              <span>${prov.name}</span>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <label class="text-xs font-medium text-neutral-500">Status</label>
          <select class="input w-40" onchange="outcomeSetStatus('${v.id}', this.value)">
            ${["Arrived", "Confirmed", "Not Confirmed", "Completed", "No-Show", "Cancelled"].map(s => `<option ${s === v.status ? "selected" : ""}>${s}</option>`).join("")}
          </select>
          <button class="btn btn-primary" onclick="outcomeSave('${v.id}')"><i data-lucide="check" class="w-4 h-4"></i>${out.saved ? "Save changes" : "Save & complete"}</button>
        </div>
      </div>
      ${out.saved ? `<div class="text-xs text-neutral-500 -mt-3 flex items-center gap-1.5"><i data-lucide="circle-check" class="w-3.5 h-3.5 text-primary-600"></i>Outcome saved${out.savedAt ? " at " + fmtClock(out.savedAt) : ""}</div>` : ""}

      <div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <div class="flex flex-col gap-5 min-w-0">
          <div id="dictation-card">${renderDictationCard(v)}</div>

          <div class="card">
            <div class="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
              <div>
                <h3 class="text-base font-semibold text-ink">Clinical Notes</h3>
                <p class="text-xs text-neutral-500 mt-0.5">Type, dictate, or record — then summarize any note into the format you need.</p>
              </div>
              <button class="btn btn-secondary" onclick="openRecordingHistory('${v.id}')">
                <i data-lucide="history" class="w-4 h-4"></i>Recording history
                ${recCount ? `<span class="nav-badge bg-neutral-100 text-neutral-600">${recCount}</span>` : ""}
              </button>
            </div>
            <div class="flex flex-col divide-y divide-neutral-100">
              ${NOTE_SECTIONS.map(s => `<div id="note-${s.key}">${renderNoteSection(v, s.key)}</div>`).join("")}
            </div>
            <div class="px-5 py-3 border-t border-neutral-100 text-xs text-neutral-400 flex items-center gap-1.5">
              <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>All entries are logged for HIPAA compliance. Raw recordings are always retained.
            </div>
          </div>
        </div>

        <aside class="flex flex-col gap-5 xl:sticky xl:top-0">${renderDetailsPanel(v, p, prov)}</aside>
      </div>
    </div>`;
  if (typeof lucide !== "undefined") lucide.createIcons();
  updateRecPill();
});

// ─── Right column: patient + appointment details ────────────────────────────────
function renderDetailsPanel(v, p, prov) {
  const start = schedMinutes(v.time);
  const field = (label, value) => `<div><div class="text-xs font-medium text-neutral-500 mb-0.5">${label}</div><div class="text-sm text-ink">${value}</div></div>`;
  const select = (label, opts, sel, req) => `
    <label class="block">
      <span class="flex items-center justify-between text-xs font-medium text-neutral-500 mb-1">${label}${req ? '<span class="text-red-600 font-normal">Required</span>' : ""}</span>
      <select class="input">${opts.map(o => `<option ${o === sel ? "selected" : ""}>${o}</option>`).join("")}</select>
    </label>`;
  return `
    <div class="card p-5 flex flex-col gap-4">
      <div class="section-label">Patient</div>
      <div class="grid grid-cols-2 gap-3">
        ${field("Phone", `${p.phone} <span class="text-neutral-400">(home)</span>`)}
        ${field("Last purchase", "1 year 4 months")}
        ${field("Email", `<span class="truncate block">${p.email}</span>`)}
        ${field("Tags", (p.tags || []).slice(0, 2).map(t => `<span class="pill pill-neutral mr-1">${t}</span>`).join("") || "—")}
      </div>
    </div>
    <div class="card p-5 flex flex-col gap-4">
      <div class="section-label">Appointment</div>
      <div class="grid grid-cols-2 gap-3">
        ${field("Clinic", "Portland Hearing Center")}
        ${field("Provider", prov.name)}
        ${field("Date", schedDayLabel(v.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" }))}
        ${field("Time", `${schedFmtTime(start)} – ${schedFmtTime(start + v.length)}`)}
        ${field("Length", `${v.length} min`)}
        ${field("Resource", v.resource)}
      </div>
      ${select("Appointment type", Object.keys(APPT_TYPES), v.type)}
    </div>
    <div class="card">
      <button class="w-full flex items-center justify-between px-5 py-4 text-left" onclick="outcomeUi.detailsOpen=!outcomeUi.detailsOpen;router.rerenderCurrentScreen()">
        <span class="section-label">Referral &amp; billing</span>
        <i data-lucide="${outcomeUi.detailsOpen ? "chevron-up" : "chevron-down"}" class="w-4 h-4 text-neutral-400"></i>
      </button>
      ${outcomeUi.detailsOpen ? `
      <div class="px-5 pb-5 flex flex-col gap-3">
        ${select("Referral source", ["Direct Mail", "Physician", "Website", "Friend / Family", "Insurance"], "Direct Mail", true)}
        ${select("Referral subcategory", ["Follow Up Letter", "Postcard", "Newsletter"], "Follow Up Letter", true)}
        ${select("Campaign", ["6 month", "Annual recall", "Spring open house"], "6 month", true)}
        ${select("Referral physician", ["Dr. Jones", "Dr. Patel", "Dr. Alvarez"], "Dr. Jones")}
        <div class="grid grid-cols-2 gap-3">
          <label class="block"><span class="block text-xs font-medium text-neutral-500 mb-1">Prior auth #</span><input class="input" placeholder="—"></label>
          <label class="block"><span class="block text-xs font-medium text-neutral-500 mb-1">Prior auth exp.</span><input class="input" placeholder="MM/DD/YYYY"></label>
        </div>
        <label class="block"><span class="block text-xs font-medium text-neutral-500 mb-1">Description</span><input class="input" placeholder="Optional"></label>
      </div>` : ""}
    </div>`;
}

// ─── Note section ───────────────────────────────────────────────────────────────
function renderNoteSection(v, key) {
  const n = getOutcome(v.id).notes[key];
  const label = NOTE_SECTIONS.find(s => s.key === key).label;
  const hasAi = n.ai != null;
  const busy = !!outcomeUi.summarizing[key];
  const dictating = outcomeUi.dictating === key;
  const recBusy = NotesRecorder.active && NotesRecorder.visitId === v.id;
  const menu = outcomeUi.menu && outcomeUi.menu.section === key ? outcomeUi.menu.type : null;
  const shown = noteShown(n);
  const canSummarize = !!n.original.trim() && !busy && !dictating;

  const toolbarBtn = (icon, title, action) => `<button class="btn-icon w-7 h-7" title="${title}" onmousedown="event.preventDefault()" onclick="${action}"><i data-lucide="${icon}" class="w-4 h-4"></i></button>`;

  return `
    <section class="px-5 py-5" data-note="${key}">
      <div class="flex items-center gap-2 mb-2.5 min-h-8 flex-wrap">
        <h4 class="text-sm font-semibold text-ink">${label}</h4>
        ${hasAi ? `<span class="pill pill-success"><i data-lucide="sparkles" class="w-3 h-3"></i>AI · ${formatLabel(n.format)}${n.aiSource === "recording" ? " · from recording" : ""}</span>` : ""}
        ${hasAi && n.stale ? `<span class="pill pill-warning" title="The original changed after summarizing"><i data-lucide="refresh-cw" class="w-3 h-3"></i>Original edited</span>` : ""}
        <div class="ml-auto flex items-center gap-2">
          ${hasAi ? `
            <div class="inline-flex p-0.5 bg-neutral-100 rounded-lg" role="tablist">
              <button onclick="noteSetView('${key}','original')" class="h-7 px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${n.view === "original" ? "bg-white text-ink shadow-card" : "text-neutral-500 hover:text-ink"}"><i data-lucide="file-text" class="w-3.5 h-3.5"></i>Original</button>
              <button onclick="noteSetView('${key}','ai')" class="h-7 px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${n.view === "ai" ? "bg-white text-primary-700 shadow-card" : "text-neutral-500 hover:text-ink"}"><i data-lucide="sparkles" class="w-3.5 h-3.5"></i>AI summary</button>
            </div>
            <button class="btn btn-sm text-red-600 hover:bg-red-50 px-2" onclick="noteDiscardAi('${key}')" title="Discard the AI version and keep the original"><i data-lucide="x" class="w-3.5 h-3.5"></i>Discard AI</button>` : ""}
        </div>
      </div>

      <div class="note-editor rounded-xl border ${dictating ? "border-red-300 ring-2 ring-red-500/10" : "border-neutral-200"} bg-white focus-within:border-primary-600 focus-within:ring-2 focus-within:ring-primary-600/15 transition-shadow">
        <div class="flex items-center gap-0.5 px-2 py-1.5 border-b border-neutral-100 bg-neutral-50/60 rounded-t-xl flex-wrap">
          ${toolbarBtn("bold", "Bold", `noteWrap('${key}','**')`)}
          ${toolbarBtn("italic", "Italic", `noteWrap('${key}','_')`)}
          ${toolbarBtn("list", "Bulleted list", `noteList('${key}','• ')`)}
          ${toolbarBtn("list-ordered", "Numbered list", `noteList('${key}','1. ')`)}
          ${toolbarBtn("copy", "Copy note", `copyText(noteShown(getOutcome('${v.id}').notes['${key}']), '${label} copied')`)}

          <div class="ml-auto flex items-center gap-1.5">
            <div class="relative" data-menu-root>
              <button class="btn btn-sm btn-tertiary" onclick="noteToggleMenu('${key}','quick')"><i data-lucide="notebook-pen" class="w-3.5 h-3.5"></i>Quick notes</button>
              ${menu === "quick" ? renderQuickMenu(key) : ""}
            </div>
            <div class="w-px h-5 bg-neutral-200"></div>
            <div class="relative inline-flex" data-menu-root>
              <button class="btn btn-sm rounded-r-none ${canSummarize ? "bg-primary-50 text-primary-700 hover:bg-primary-100" : "bg-neutral-100 text-neutral-400"}" ${canSummarize ? "" : "disabled"}
                onclick="noteSummarize('${key}')" title="${n.original.trim() ? "Summarize the original text" : "Add text to summarize"}">
                ${busy ? `<i data-lucide="loader-circle" class="w-3.5 h-3.5 animate-spin"></i>Summarizing…` : `<i data-lucide="sparkles" class="w-3.5 h-3.5"></i>${hasAi && !n.stale ? "Re-summarize" : "Summarize"}`}
              </button>
              <button class="btn btn-sm rounded-l-none border-l border-white/60 px-2 ${canSummarize ? "bg-primary-50 text-primary-700 hover:bg-primary-100" : "bg-neutral-100 text-neutral-500"}" ${busy || dictating ? "disabled" : ""}
                onclick="noteToggleMenu('${key}','format')" title="Summary format">
                ${formatLabel(n.format)}<i data-lucide="chevron-down" class="w-3.5 h-3.5"></i>
              </button>
              ${menu === "format" ? renderFormatMenu(key, n) : ""}
            </div>
            <div class="w-px h-5 bg-neutral-200"></div>
            ${dictating
              ? `<button class="btn btn-sm bg-red-600 text-white hover:bg-red-700" onclick="stopDictation()"><span class="level-bars"><i></i><i></i><i></i></span>Stop</button>`
              : `<button class="btn btn-sm btn-primary" ${recBusy || busy || outcomeUi.dictating ? "disabled" : ""} title="${recBusy ? "Microphone in use by appointment recording" : "Dictate into this note"}" onclick="startDictation('${key}')"><i data-lucide="mic" class="w-3.5 h-3.5"></i>Dictate</button>`}
          </div>
        </div>
        <div class="relative">
          <textarea id="ta-${key}" class="note-textarea block w-full resize-y px-4 py-3 text-sm leading-6 text-ink bg-transparent focus:outline-none rounded-b-xl ${outcomeUi.flash[key] ? "note-flash" : ""} ${n.view === "ai" && hasAi ? "note-ai" : ""}"
            placeholder="${dictating ? "Listening…" : "Type notes, dictate, or type a [shortcut] to add a Quick Note"}"
            oninput="noteInput('${key}', this)" ${busy ? "readonly" : ""}>${esc(shown)}</textarea>
          ${busy ? `<div class="absolute inset-0 rounded-b-xl note-shimmer pointer-events-none"></div>` : ""}
        </div>
      </div>
    </section>`;
}

function renderFormatMenu(key, n) {
  return `
    <div class="menu absolute right-0 top-full mt-1.5 w-72 z-40">
      <div class="menu-heading">Summary format</div>
      ${NOTE_FORMATS.map(f => `
        <a class="menu-item ${f.key === n.format ? "menu-item-active" : ""}" onclick="noteSetFormat('${key}','${f.key}')">
          <div class="flex-1"><div class="font-medium">${f.label}</div><div class="text-xs text-neutral-500 font-normal">${f.hint}</div></div>
          ${f.key === n.format ? '<i data-lucide="check" class="w-4 h-4"></i>' : ""}
        </a>`).join("")}
      ${n.original.trim() ? `<div class="px-4 pt-2 pb-1 text-[11px] text-neutral-400">Picking a format summarizes from the original text.</div>` : ""}
    </div>`;
}

function renderQuickMenu(key) {
  return `
    <div class="menu absolute right-0 top-full mt-1.5 w-80 z-40">
      <div class="menu-heading">Quick notes</div>
      ${QUICK_NOTES.map(q => `
        <a class="menu-item" onclick="noteInsertQuick('${key}','${q.key}')">
          <code class="text-[11px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600">[${q.key}]</code>
          <span class="flex-1 truncate">${q.label}</span>
        </a>`).join("")}
      <div class="px-4 pt-2 pb-1 text-[11px] text-neutral-400">Tip: type a shortcut in square brackets, e.g. [otos]</div>
    </div>`;
}

function rerenderNote(key) {
  const vId = currentVisitId();
  const el = document.getElementById("note-" + key);
  if (!vId || !el) return;
  const ta = document.getElementById("ta-" + key);
  const height = ta ? ta.style.height : "";
  el.innerHTML = renderNoteSection(getVisit(vId), key);
  const nta = document.getElementById("ta-" + key);
  if (nta && height) nta.style.height = height;
  if (typeof lucide !== "undefined") lucide.createIcons();
}
function rerenderAllNotes() { NOTE_SECTIONS.forEach(s => rerenderNote(s.key)); }

function flashNote(key) {
  outcomeUi.flash[key] = true;
  setTimeout(() => { delete outcomeUi.flash[key]; const ta = document.getElementById("ta-" + key); if (ta) ta.classList.remove("note-flash"); }, 1600);
}

// ─── Note actions ───────────────────────────────────────────────────────────────
function activeNote(key) { const id = currentVisitId(); return id ? getOutcome(id).notes[key] : null; }

function noteInput(key, ta) {
  const n = activeNote(key); if (!n) return;
  // [shortcut] expansion
  const pos = ta.selectionStart;
  const before = ta.value.slice(0, pos);
  const m = before.match(/\[(\w+)\]$/);
  if (m) {
    const q = QUICK_NOTES.find(x => x.key === m[1].toLowerCase());
    if (q) {
      ta.value = before.slice(0, -m[0].length) + q.text + ta.value.slice(pos);
      const np = pos - m[0].length + q.text.length;
      ta.setSelectionRange(np, np);
      showToast(`Quick note “${q.label}” added`, "success");
    }
  }
  const before_ = { stale: n.stale, has: !!n.original.trim() };
  setNoteShown(n, ta.value);
  persistState();
  // Re-render only when the toolbar state changes (Summarize enabled / stale badge)
  if (before_.stale !== n.stale || before_.has !== !!n.original.trim()) rerenderNoteKeepFocus(key);
}

function rerenderNoteKeepFocus(key) {
  const ta = document.getElementById("ta-" + key);
  const sel = ta ? [ta.selectionStart, ta.selectionEnd] : null;
  rerenderNote(key);
  const nta = document.getElementById("ta-" + key);
  if (nta && sel) { nta.focus(); nta.setSelectionRange(sel[0], sel[1]); }
}

function noteInsertAtCursor(key, text) {
  const n = activeNote(key); if (!n) return;
  const ta = document.getElementById("ta-" + key);
  const cur = noteShown(n);
  const pos = ta && document.activeElement === ta ? ta.selectionStart : cur.length;
  const sep = pos > 0 && !/\s$/.test(cur.slice(0, pos)) ? " " : "";
  setNoteShown(n, cur.slice(0, pos) + sep + text + cur.slice(pos));
  persistState();
}

function noteInsertQuick(key, qKey) {
  const q = QUICK_NOTES.find(x => x.key === qKey);
  outcomeUi.menu = null;
  noteInsertAtCursor(key, q.text);
  rerenderNote(key);
}

function noteWrap(key, mark) {
  const ta = document.getElementById("ta-" + key); const n = activeNote(key); if (!ta || !n) return;
  const [s, e] = [ta.selectionStart, ta.selectionEnd];
  if (s === e) return;
  ta.value = ta.value.slice(0, s) + mark + ta.value.slice(s, e) + mark + ta.value.slice(e);
  setNoteShown(n, ta.value); persistState();
  ta.focus(); ta.setSelectionRange(s + mark.length, e + mark.length);
}

function noteList(key, prefix) {
  const ta = document.getElementById("ta-" + key); const n = activeNote(key); if (!ta || !n) return;
  const v = ta.value;
  const s = v.lastIndexOf("\n", ta.selectionStart - 1) + 1;
  let e = v.indexOf("\n", ta.selectionEnd); if (e === -1) e = v.length;
  let i = 0;
  const block = v.slice(s, e).split("\n").map(l => l.trim() ? (prefix === "1. " ? `${++i}. ` : prefix) + l.replace(/^(•\s|\d+\.\s)/, "") : l).join("\n");
  ta.value = v.slice(0, s) + block + v.slice(e);
  setNoteShown(n, ta.value); persistState(); ta.focus();
}

function noteToggleMenu(key, type) {
  const same = outcomeUi.menu && outcomeUi.menu.section === key && outcomeUi.menu.type === type;
  const prev = outcomeUi.menu;
  outcomeUi.menu = same ? null : { section: key, type };
  if (prev && prev.section !== key) rerenderNote(prev.section);
  rerenderNote(key);
}

document.addEventListener("click", (e) => {
  if (!outcomeUi.menu) return;
  if (e.target.closest && e.target.closest("[data-menu-root]")) return;
  const key = outcomeUi.menu.section; outcomeUi.menu = null; rerenderNote(key);
});

function noteSetView(key, view) {
  const n = activeNote(key); if (!n) return;
  n.view = view; persistState(); rerenderNote(key);
}

function noteDiscardAi(key) {
  const n = activeNote(key); if (!n) return;
  n.ai = null; n.view = "original"; n.aiSource = null; n.stale = false;
  persistState(); rerenderNote(key);
  showToast("AI version discarded — original kept", "info");
}

function noteSetFormat(key, format) {
  const n = activeNote(key); if (!n) return;
  outcomeUi.menu = null;
  const changed = n.format !== format;
  n.format = format; persistState();
  if (n.original.trim() && (changed || n.ai == null)) noteSummarize(key);
  else rerenderNote(key);
}

function noteSummarize(key) {
  const n = activeNote(key); const vId = currentVisitId();
  if (!n || !n.original.trim() || outcomeUi.summarizing[key]) return;
  outcomeUi.summarizing[key] = true; outcomeUi.menu = null;
  rerenderNote(key);
  setTimeout(() => {
    const note = getOutcome(vId).notes[key];
    note.ai = summarizeText(note.original, note.format);
    note.view = "ai"; note.stale = false; note.aiSource = note.aiSource === "recording" ? "recording" : "summarize";
    delete outcomeUi.summarizing[key];
    persistState();
    flashNote(key);
    if (currentVisitId() === vId) rerenderNote(key);
  }, 1300);
}

// ─── Single-note dictation (simulated speech → raw text) ────────────────────────
function startDictation(key) {
  const n = activeNote(key); if (!n || outcomeUi.dictating) return;
  if (NotesRecorder.active) { showToast("The microphone is in use by the appointment recording", "warning"); return; }
  outcomeUi.dictating = key;
  // Dictation is raw clinician speech — always lands in the original text.
  n.view = "original";
  const words = NOTE_DICTATIONS[key].text.split(" ");
  const base = n.original.replace(/\s+$/, "");
  let i = 0;
  NOTE_SECTIONS.forEach(s => rerenderNote(s.key));
  const ta = document.getElementById("ta-" + key);
  if (ta) ta.scrollIntoView({ block: "center", behavior: "smooth" });
  dictationTimer = setInterval(() => {
    const note = activeNote(key);
    if (!note || outcomeUi.dictating !== key) { stopDictation(true); return; }
    i++;
    const spoken = words.slice(0, i).join(" ");
    note.original = (base ? base + (base.endsWith(".") ? " " : "\n") : "") + spoken;
    if (note.ai != null) note.stale = true;
    const t = document.getElementById("ta-" + key);
    if (t) { t.value = note.original; t.scrollTop = t.scrollHeight; }
    if (i >= words.length) stopDictation();
  }, 140);
}

function stopDictation(silent) {
  if (dictationTimer) clearInterval(dictationTimer);
  dictationTimer = null;
  const key = outcomeUi.dictating;
  outcomeUi.dictating = null;
  if (!key || silent) return;
  persistState();
  NOTE_SECTIONS.forEach(s => rerenderNote(s.key));
  showToast("Dictation added — summarize when you're ready", "success");
}

// ─── Status & save ──────────────────────────────────────────────────────────────
function outcomeSetStatus(visitId, status) {
  getVisit(visitId).status = status; persistState();
}

function outcomeSave(visitId) {
  if (NotesRecorder.active && NotesRecorder.visitId === visitId) {
    showToast("Stop the appointment recording before saving", "warning"); return;
  }
  const v = getVisit(visitId); const out = getOutcome(visitId);
  v.status = "Completed"; out.saved = true; out.savedAt = demoNowIso();
  persistState();
  const p = getPatientById(v.patientId);
  showToast(`Outcome saved — ${p.firstName} ${p.lastName} marked Completed`, "success");
  router.rerenderCurrentScreen();
}
