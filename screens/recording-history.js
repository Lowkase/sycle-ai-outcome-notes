// AI Notes — Recording History: searchable raw transcripts across a patient's
// visits, with copy and insert-into-note actions.

let rh = null; // { visitId, patientId, scope, query, selectedId, section, hit }

function openRecordingHistory(visitId) {
  const v = getVisit(visitId);
  const mine = AppState.recordings.filter(r => r.visitId === visitId);
  rh = {
    visitId, patientId: v.patientId,
    scope: mine.length ? "visit" : "all",
    query: "", section: "all", hit: 0,
    selectedId: (mine[mine.length - 1] || rhRecordings("all", v.patientId, visitId)[0] || {}).id || null
  };
  const root = document.createElement("div");
  root.id = "rh-root";
  root.className = "fixed inset-0 z-[500] bg-ink/40 backdrop-blur-[1px] flex items-center justify-center p-6";
  root.onclick = (e) => { if (e.target === root) closeRecordingHistory(); };
  document.body.appendChild(root);
  document.addEventListener("keydown", rhKeys);
  rhRender();
  setTimeout(() => { const s = document.getElementById("rh-search"); if (s) s.focus(); }, 30);
}

function closeRecordingHistory() {
  const root = document.getElementById("rh-root"); if (root) root.remove();
  document.removeEventListener("keydown", rhKeys);
  rhHideSelBar();
  rh = null;
}

function rhKeys(e) {
  if (!rh) return;
  if (e.key === "Escape") { closeRecordingHistory(); return; }
  if (e.key === "Enter" && document.activeElement && document.activeElement.id === "rh-search") {
    e.preventDefault(); rhStep(e.shiftKey ? -1 : 1);
  }
}

function rhRecordings(scope, patientId, visitId) {
  return AppState.recordings
    .filter(r => r.patientId === patientId && (scope === "all" || r.visitId === visitId))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

function rhMatches(rec, q) {
  if (!q) return 0;
  const re = new RegExp(rhEscapeRe(q), "gi");
  return rec.lines.reduce((n, l) => n + ((l.text.match(re) || []).length), 0);
}
function rhEscapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

function rhSpeaker(rec, spk) {
  if (spk === "A") return rec.clinician.replace(/^Dr\. (\w+) /, "Dr. ");
  const p = getPatientById(rec.patientId);
  return p ? p.firstName : "Patient";
}

function rhRender() {
  const root = document.getElementById("rh-root"); if (!root || !rh) return;
  const p = getPatientById(rh.patientId);
  const v = getVisit(rh.visitId);
  const list = rhRecordings(rh.scope, rh.patientId, rh.visitId);
  const allCount = rhRecordings("all", rh.patientId, rh.visitId).length;
  const visitCount = rhRecordings("visit", rh.patientId, rh.visitId).length;
  if (!list.some(r => r.id === rh.selectedId)) rh.selectedId = list[0] ? list[0].id : null;
  const rec = AppState.recordings.find(r => r.id === rh.selectedId);
  const q = rh.query.trim();
  const totalHits = list.reduce((n, r) => n + rhMatches(r, q), 0);

  root.innerHTML = `
    <div class="bg-white rounded-2xl shadow-pop w-full max-w-[1100px] h-[min(760px,92vh)] flex flex-col overflow-hidden">
      <div class="flex items-center gap-3 px-5 py-4 border-b border-neutral-200">
        <span class="w-9 h-9 rounded-lg bg-primary-50 text-primary-700 flex items-center justify-center"><i data-lucide="history" class="w-4 h-4"></i></span>
        <div class="flex-1 min-w-0">
          <div class="text-base font-semibold text-ink">Recording history</div>
          <div class="text-xs text-neutral-500">${p.firstName} ${p.lastName} · Raw transcripts are kept for every recorded appointment</div>
        </div>
        <button class="btn-icon" onclick="closeRecordingHistory()" title="Close (Esc)"><i data-lucide="x" class="w-5 h-5"></i></button>
      </div>

      <div class="flex flex-1 min-h-0">
        <!-- Left: search, scope, list -->
        <div class="w-[300px] shrink-0 border-r border-neutral-200 flex flex-col bg-neutral-50/60">
          <div class="p-3 flex flex-col gap-2.5 border-b border-neutral-200">
            <div class="relative">
              <i data-lucide="search" class="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input id="rh-search" class="input pl-9 pr-8" placeholder="Search transcripts…" value="${esc(rh.query)}" oninput="rhSetQuery(this.value)">
              ${q ? `<button class="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-ink" onclick="rhSetQuery('');document.getElementById('rh-search').focus()"><i data-lucide="x" class="w-4 h-4"></i></button>` : ""}
            </div>
            <div class="grid grid-cols-2 gap-1 p-0.5 bg-neutral-100 rounded-lg">
              ${[["visit", "This visit", visitCount], ["all", "All visits", allCount]].map(([k, l, c]) => `
                <button onclick="rhSetScope('${k}')" class="h-7 rounded-md text-xs font-semibold ${rh.scope === k ? "bg-white text-ink shadow-card" : "text-neutral-500 hover:text-ink"}">${l} <span class="text-neutral-400 font-medium">${c}</span></button>`).join("")}
            </div>
            ${q ? `<div class="text-xs text-neutral-500">${totalHits} match${totalHits === 1 ? "" : "es"} in ${list.filter(r => rhMatches(r, q)).length} recording${list.filter(r => rhMatches(r, q)).length === 1 ? "" : "s"}</div>` : ""}
          </div>
          <div class="flex-1 overflow-auto p-2 flex flex-col gap-1">
            ${list.length ? list.map(r => rhListItem(r, q, v)).join("") : `
              <div class="text-center px-4 py-10">
                <i data-lucide="mic-off" class="w-6 h-6 text-neutral-300 mx-auto"></i>
                <div class="text-sm font-medium text-ink mt-2">No recordings for this visit yet</div>
                ${allCount ? `<button class="btn btn-tertiary btn-sm mt-2" onclick="rhSetScope('all')">Show all ${allCount} from earlier visits</button>` : `<div class="text-xs text-neutral-500 mt-1">Use Record appointment to capture one.</div>`}
              </div>`}
          </div>
        </div>

        <!-- Right: transcript -->
        <div class="flex-1 min-w-0 flex flex-col">${rec ? rhTranscript(rec, q) : `<div class="flex-1 flex items-center justify-center text-sm text-neutral-400">Select a recording</div>`}</div>
      </div>
    </div>`;
  if (typeof lucide !== "undefined") lucide.createIcons();
  rhFocusHit(false);
}

function rhListItem(r, q, v) {
  const hits = rhMatches(r, q);
  const active = r.id === rh.selectedId;
  const thisVisit = r.visitId === v.id;
  const dim = q && !hits;
  return `
    <button onclick="rhSelect('${r.id}')" class="w-full text-left rounded-lg px-3 py-2.5 border transition-colors ${active ? "bg-white border-primary-300 shadow-card" : "border-transparent hover:bg-white hover:border-neutral-200"} ${dim ? "opacity-50" : ""}">
      <div class="flex items-center gap-2">
        <span class="text-sm font-semibold text-ink truncate">${esc(r.visitType)}</span>
        ${thisVisit ? `<span class="pill pill-info">This visit</span>` : ""}
        ${hits ? `<span class="ml-auto nav-badge bg-amber-100 text-amber-800">${hits}</span>` : ""}
      </div>
      <div class="text-xs text-neutral-500 mt-0.5">${fmtDateShort(r.startedAt)} · ${fmtClock(r.startedAt)}</div>
      <div class="text-xs text-neutral-500 mt-1 flex items-center gap-2">
        <span class="inline-flex items-center gap-1"><i data-lucide="user-round" class="w-3 h-3"></i>${esc(r.clinician)}</span>
        <span class="inline-flex items-center gap-1"><i data-lucide="clock" class="w-3 h-3"></i>${fmtDuration(r.durationSec)}</span>
      </div>
    </button>`;
}

function rhTranscript(rec, q) {
  const re = q ? new RegExp(rhEscapeRe(q), "gi") : null;
  let hitN = 0;
  const lines = rec.lines.filter(l => rh.section === "all" || l.section === rh.section);
  const hits = re ? lines.reduce((n, l) => n + ((l.text.match(re) || []).length), 0) : 0;
  const sectionLabel = (k) => (NOTE_SECTIONS.find(s => s.key === k) || {}).label;
  let lastSection = null;

  const body = lines.map((l, i) => {
    let html = esc(l.text);
    if (re) html = html.replace(new RegExp(rhEscapeRe(esc(q)), "gi"), (m) => `<mark class="rh-hit" data-hit="${hitN++}">${m}</mark>`);
    const header = rh.section === "all" && l.section !== lastSection
      ? `<div class="flex items-center gap-2 pt-4 pb-1 first:pt-0"><span class="section-label">${sectionLabel(l.section)}</span><span class="flex-1 h-px bg-neutral-100"></span></div>` : "";
    lastSection = l.section;
    const idx = rec.lines.indexOf(l);
    if (l.spk === "~") {
      return `${header}<div class="rh-line group flex gap-3 py-1" data-line="${idx}">
        <span class="w-11 shrink-0 text-[11px] text-neutral-300 tabular-nums pt-0.5">${fmtDuration(l.t)}</span>
        <span class="text-sm italic text-neutral-400">[${html}]</span></div>`;
    }
    return `${header}<div class="rh-line group flex gap-3 py-1.5 rounded-md -mx-2 px-2 hover:bg-neutral-50" data-line="${idx}">
      <span class="w-11 shrink-0 text-[11px] text-neutral-400 tabular-nums pt-0.5">${fmtDuration(l.t)}</span>
      <span class="w-24 shrink-0 text-xs font-semibold pt-0.5 truncate ${l.spk === "A" ? "text-primary-700" : "text-neutral-600"}">${esc(rhSpeaker(rec, l.spk))}</span>
      <span class="flex-1 text-sm text-ink leading-6 rh-text">${html}</span>
      <span class="opacity-0 group-hover:opacity-100 transition-opacity flex items-start gap-0.5 shrink-0">
        <button class="btn-icon w-7 h-7" title="Copy line" onclick="rhCopyLine(${idx})"><i data-lucide="copy" class="w-3.5 h-3.5"></i></button>
      </span>
    </div>`;
  }).join("");

  const canInsert = rhCanInsert();
  return `
    <div class="px-5 py-3.5 border-b border-neutral-200 flex items-center gap-3 flex-wrap">
      <div class="min-w-0">
        <div class="text-sm font-semibold text-ink">${esc(rec.visitType)} · ${fmtDateShort(rec.startedAt)}, ${fmtClock(rec.startedAt)}</div>
        <div class="text-xs text-neutral-500 mt-0.5 flex items-center gap-2">
          <span>${esc(rec.clinician)}</span><span class="text-neutral-300">•</span>
          <span>${fmtDuration(rec.durationSec)}</span><span class="text-neutral-300">•</span>
          <span>${rec.mode === "summarized" ? "Summarized into notes" : "Raw transcript added to notes"}</span>
        </div>
      </div>
      <div class="ml-auto flex items-center gap-2">
        ${q ? `
          <div class="flex items-center gap-1 text-xs text-neutral-500 mr-1">
            <span class="tabular-nums">${hits ? `${Math.min(rh.hit + 1, hits)} of ${hits}` : "No matches"}</span>
            <button class="btn-icon w-7 h-7" ${hits ? "" : "disabled"} onclick="rhStep(-1)" title="Previous (Shift+Enter)"><i data-lucide="chevron-up" class="w-4 h-4"></i></button>
            <button class="btn-icon w-7 h-7" ${hits ? "" : "disabled"} onclick="rhStep(1)" title="Next (Enter)"><i data-lucide="chevron-down" class="w-4 h-4"></i></button>
          </div>` : ""}
        <button class="btn btn-secondary btn-sm" onclick="rhCopyAll()"><i data-lucide="copy" class="w-3.5 h-3.5"></i>Copy ${rh.section === "all" ? "transcript" : "section"}</button>
      </div>
    </div>
    <div class="px-5 py-2.5 border-b border-neutral-100 flex items-center gap-1.5 flex-wrap">
      ${[["all", "Full transcript"], ...NOTE_SECTIONS.map(s => [s.key, s.label])].map(([k, l]) => `
        <button onclick="rhSetSection('${k}')" class="h-7 px-3 rounded-full text-xs font-medium border ${rh.section === k ? "bg-ink text-white border-ink" : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300"}">${l}</button>`).join("")}
      <span class="ml-auto text-[11px] text-neutral-400 inline-flex items-center gap-1"><i data-lucide="mouse-pointer-2" class="w-3 h-3"></i>${canInsert ? "Select text to copy or insert into a note" : "Select text to copy"}</span>
    </div>
    <div id="rh-body" class="flex-1 overflow-auto px-5 py-4" onmouseup="rhOnSelect()">${body || `<div class="text-sm text-neutral-400">Nothing in this section.</div>`}</div>`;
}

// ─── Interactions ───────────────────────────────────────────────────────────────
function rhSetQuery(val) {
  rh.query = val; rh.hit = 0;
  const q = val.trim();
  const list = rhRecordings(rh.scope, rh.patientId, rh.visitId);
  const cur = list.find(r => r.id === rh.selectedId);
  if (q && cur && !rhMatches(cur, q)) {
    const first = list.find(r => rhMatches(r, q));
    if (first) rh.selectedId = first.id;
  }
  if (q) rh.section = "all";
  const input = document.getElementById("rh-search");
  const pos = input ? input.selectionStart : val.length;
  rhRender();
  const ni = document.getElementById("rh-search");
  if (ni) { ni.focus(); ni.setSelectionRange(pos, pos); }
}
function rhSetScope(s) { rh.scope = s; rh.hit = 0; rhRender(); }
function rhSelect(id) { rh.selectedId = id; rh.hit = 0; rhHideSelBar(); rhRender(); }
function rhSetSection(k) { rh.section = k; rh.hit = 0; rhHideSelBar(); rhRender(); }

function rhStep(d) {
  const marks = document.querySelectorAll("#rh-body mark.rh-hit");
  if (!marks.length) return;
  rh.hit = (rh.hit + d + marks.length) % marks.length;
  rhRender();
  rhFocusHit(true);
}

function rhFocusHit(smooth) {
  const marks = document.querySelectorAll("#rh-body mark.rh-hit");
  if (!marks.length) return;
  const m = marks[Math.min(rh.hit, marks.length - 1)];
  m.classList.add("rh-hit-current");
  m.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
}

function rhCurrentRec() { return AppState.recordings.find(r => r.id === rh.selectedId); }

function rhLineText(rec, l) {
  return l.spk === "~" ? `[${l.text}]` : `${rhSpeaker(rec, l.spk)}: ${l.text}`;
}

function rhCopyLine(idx) {
  const rec = rhCurrentRec();
  copyText(rhLineText(rec, rec.lines[idx]), "Line copied");
}

function rhCopyAll() {
  const rec = rhCurrentRec();
  const lines = rec.lines.filter(l => rh.section === "all" || l.section === rh.section);
  const header = `${rec.visitType} — ${fmtDateShort(rec.startedAt)} ${fmtClock(rec.startedAt)} — ${rec.clinician}`;
  copyText(header + "\n\n" + lines.map(l => rhLineText(rec, l)).join("\n"), rh.section === "all" ? "Transcript copied" : "Section copied");
}

// ─── Selection toolbar ──────────────────────────────────────────────────────────
function rhCanInsert() {
  return currentVisitId() === (rh && rh.visitId);
}

function rhSelectedText() {
  const sel = window.getSelection();
  const body = document.getElementById("rh-body");
  if (!sel || sel.isCollapsed || !body || !body.contains(sel.anchorNode)) return "";
  // Rebuild text line-by-line so speaker labels / timestamps are clean
  const rec = rhCurrentRec();
  const range = sel.getRangeAt(0);
  const lineEls = [...body.querySelectorAll("[data-line]")].filter(el => range.intersectsNode(el));
  if (lineEls.length > 1) {
    return lineEls.map(el => rhLineText(rec, rec.lines[+el.dataset.line])).join("\n");
  }
  return sel.toString().trim();
}

function rhOnSelect() {
  setTimeout(() => {
    const text = rhSelectedText();
    if (!text) { rhHideSelBar(); return; }
    const rect = window.getSelection().getRangeAt(0).getBoundingClientRect();
    let bar = document.getElementById("rh-selbar");
    if (!bar) { bar = document.createElement("div"); bar.id = "rh-selbar"; document.body.appendChild(bar); }
    bar.className = "fixed z-[600] menu py-1 px-1 flex items-center gap-0.5";
    bar.dataset.text = text;
    bar.innerHTML = `
      <button class="btn btn-sm hover:bg-neutral-100 text-ink px-2" onmousedown="event.preventDefault()" onclick="rhSelCopy()"><i data-lucide="copy" class="w-3.5 h-3.5"></i>Copy</button>
      ${rhCanInsert() ? `<span class="w-px h-5 bg-neutral-200 mx-0.5"></span>
        <span class="text-[11px] text-neutral-400 px-1.5">Insert into</span>
        ${NOTE_SECTIONS.map(s => `<button class="btn btn-sm hover:bg-primary-50 text-primary-700 px-2" onmousedown="event.preventDefault()" onclick="rhSelInsert('${s.key}')">${s.label.replace("Appointment ", "")}</button>`).join("")}` : ""}`;
    if (typeof lucide !== "undefined") lucide.createIcons();
    const bw = bar.offsetWidth;
    bar.style.left = Math.max(8, Math.min(window.innerWidth - bw - 8, rect.left + rect.width / 2 - bw / 2)) + "px";
    bar.style.top = Math.max(8, rect.top - 46) + "px";
  }, 0);
}

function rhHideSelBar() { const b = document.getElementById("rh-selbar"); if (b) b.remove(); }

document.addEventListener("mousedown", (e) => {
  const bar = document.getElementById("rh-selbar");
  if (bar && !bar.contains(e.target)) rhHideSelBar();
});

function rhSelCopy() {
  const bar = document.getElementById("rh-selbar");
  copyText(bar.dataset.text, "Selection copied");
  rhHideSelBar(); window.getSelection().removeAllRanges();
}

function rhSelInsert(key) {
  const bar = document.getElementById("rh-selbar");
  const text = bar.dataset.text;
  const rec = rhCurrentRec();
  const n = getOutcome(rh.visitId).notes[key];
  const cur = noteShown(n).replace(/\s+$/, "");
  const quoted = `— From recording ${fmtDateShort(rec.startedAt)}, ${fmtClock(rec.startedAt)} —\n${text}`;
  setNoteShown(n, cur ? `${cur}\n\n${quoted}` : quoted);
  persistState();
  flashNote(key);
  rerenderNote(key);
  rhHideSelBar(); window.getSelection().removeAllRanges();
  showToast(`Inserted into ${NOTE_SECTIONS.find(s => s.key === key).label}`, "success");
}
