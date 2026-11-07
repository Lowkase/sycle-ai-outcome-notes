// AI Notes — Full appointment recording: setup, live state, processing,
// routing into notes, and the persistent recording pill.

const PAGE_LOADED_AT = Date.now();
function demoNowIso() {
  const d = new Date(new Date(NOTES_DEMO_NOW).getTime() + (Date.now() - PAGE_LOADED_AT));
  const pad = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

const REC_MAX_SEC = 30 * 60;
const MICROPHONES = ["MacBook Pro Microphone (Built-in)", "Jabra Speak 510", "AirPods Pro"];

let recSetup = { open: false, mode: "summarized", format: "narrative", mic: MICROPHONES[0] };

const NotesRecorder = {
  active: false, phase: null, visitId: null, mode: null, format: null,
  startMs: 0, startedAt: null, timer: null, captionIdx: 0, lines: [],

  start(visitId) {
    const v = getVisit(visitId);
    if (outcomeUi.dictating) stopDictation(true);
    this.active = true; this.phase = "recording"; this.visitId = visitId;
    this.mode = recSetup.mode; this.format = recSetup.format;
    this.startMs = Date.now(); this.startedAt = demoNowIso(); this.captionIdx = 0;
    const scriptKey = v.scripted || APPT_TYPES[v.type].script;
    this.lines = scriptLinesFor(scriptKey, visitNameLabel(v));
    this.scriptKey = scriptKey;
    recSetup.open = false;
    this.timer = setInterval(() => this.tick(), 250);
    refreshRecordingViews();
  },

  elapsed() { return Math.floor((Date.now() - this.startMs) / 1000); },

  tick() {
    if (this.phase !== "recording") return;
    const sec = this.elapsed();
    if (sec >= REC_MAX_SEC) { this.stop(); return; }
    const label = `${fmtDuration(sec)} / 30:00`;
    document.querySelectorAll("[data-rec-timer]").forEach(el => { el.textContent = label; });
    const idx = Math.min(this.lines.length - 1, Math.floor((Date.now() - this.startMs) / 2200));
    if (idx !== this.captionIdx) {
      this.captionIdx = idx;
      const el = document.getElementById("rec-caption");
      if (el) { el.innerHTML = captionHtml(this.lines[idx]); el.classList.remove("caption-in"); void el.offsetWidth; el.classList.add("caption-in"); }
    }
  },

  stop() {
    if (this.phase !== "recording") return;
    clearInterval(this.timer); this.timer = null;
    const durationSec = Math.max(this.elapsed(), 1);
    const visitId = this.visitId;
    this.phase = "transcribing"; refreshRecordingViews();
    setTimeout(() => {
      if (this.visitId !== visitId) return;
      if (this.mode === "summarized") { this.phase = "summarizing"; refreshRecordingViews(); }
      setTimeout(() => {
        if (this.visitId !== visitId) return;
        this.phase = "routing"; refreshRecordingViews();
        setTimeout(() => { if (this.visitId === visitId) this.finish(durationSec); }, 700);
      }, this.mode === "summarized" ? 1500 : 0);
    }, 1500);
  },

  finish(durationSec) {
    const v = getVisit(this.visitId);
    const rec = makeRecording({
      id: generateId("rec"), visitId: v.id, patientId: v.patientId, nameLabel: visitNameLabel(v),
      scriptKey: this.scriptKey, startedAt: this.startedAt,
      clinician: AppState.noteProviders.find(p => p.id === v.providerId).name,
      durationSec, mode: this.mode, visitType: v.type
    });
    AppState.recordings.push(rec);
    applyRecordingToNotes(v.id, rec, this.mode, this.format);
    const onPage = currentVisitId() === v.id;
    const p = getPatientById(v.patientId);
    this.reset();
    persistState();
    if (onPage) router.rerenderCurrentScreen();
    else refreshRecordingViews();
    showToast(onPage ? "Appointment transcription complete — notes added" : `Notes added to ${p.firstName} ${p.lastName}'s outcome`, "success");
  },

  cancel() {
    if (!confirm("Discard this recording? Nothing will be added to the notes.")) return;
    this.hardStop();
    refreshRecordingViews();
    showToast("Recording discarded", "info");
  },

  hardStop() { if (this.timer) clearInterval(this.timer); this.reset(); },
  reset() { this.active = false; this.phase = null; this.visitId = null; this.timer = null; this.lines = []; }
};

// Route each section's transcript (and summary) into the notes.
// Existing text is preserved: new content is appended below a dated divider.
function applyRecordingToNotes(visitId, rec, mode, format) {
  const out = getOutcome(visitId);
  const divider = `— From recording ${fmtClock(rec.startedAt)} —`;
  const lines = rec.lines.map(l => [l.spk, l.text, l.section]);
  const summaries = NOTE_SCRIPTS[rec.scriptKey].summaries;
  NOTE_SECTIONS.forEach(({ key }) => {
    const raw = rawSectionText(lines, key);
    if (!raw) return;
    const n = out.notes[key];
    const append = (prev, add) => prev.trim() ? `${prev.trim()}\n\n${divider}\n${add}` : add;
    if (mode === "summarized") {
      n.format = format;
      const shownBefore = noteShown(n);
      n.original = append(n.original, raw);
      n.ai = append(shownBefore, formatSummary(summaries[key], format));
      n.view = "ai"; n.aiSource = "recording"; n.stale = false;
    } else {
      n.original = append(n.original, raw);
      if (n.ai != null) n.ai = append(n.ai, raw);
      n.view = "original";
    }
    flashNote(key);
  });
}

// ─── Dictation card (top of the outcome) ────────────────────────────────────────
function captionHtml(line) {
  if (!line) return "";
  const [spk, text] = line;
  if (spk === "~") return `<span class="italic text-neutral-400">[${esc(text)}]</span>`;
  return `<span class="font-semibold ${spk === "A" ? "text-primary-700" : "text-neutral-600"}">${spk === "A" ? "Audiologist" : "Patient"}:</span> ${esc(text)}`;
}

function renderDictationCard(v) {
  const R = NotesRecorder;
  const mine = R.active && R.visitId === v.id;
  const elsewhere = R.active && R.visitId !== v.id;
  const modeWord = (mode) => mode === "summarized"
    ? `<span class="font-semibold text-primary-700">summarized</span>`
    : `<span class="font-semibold text-ink">raw</span> <span class="text-neutral-500">(not summarized)</span>`;

  if (mine && R.phase === "recording") {
    return `
      <div class="card rec-card overflow-hidden border-red-200">
        <div class="px-5 py-4 flex items-center gap-4 flex-wrap">
          <span class="rec-dot rec-dot-lg"></span>
          <div class="flex flex-col">
            <span class="text-xs font-semibold uppercase tracking-wider text-red-600">Recording appointment</span>
            <span class="text-xl font-semibold text-ink tabular-nums" data-rec-timer>${fmtDuration(R.elapsed())} / 30:00</span>
          </div>
          <span class="level-meter ml-1"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
          <div class="ml-auto flex items-center gap-2">
            <button class="btn btn-secondary" onclick="NotesRecorder.cancel()">Cancel</button>
            <button class="btn bg-red-600 text-white hover:bg-red-700" onclick="NotesRecorder.stop()"><i data-lucide="square" class="w-3.5 h-3.5 fill-current"></i>Stop &amp; add to notes</button>
          </div>
        </div>
        <div class="px-5 py-3 bg-neutral-50 border-t border-neutral-100 flex items-center gap-3">
          <i data-lucide="captions" class="w-4 h-4 text-neutral-400 shrink-0"></i>
          <div id="rec-caption" class="text-sm text-neutral-700 truncate caption-in">${captionHtml(R.lines[R.captionIdx])}</div>
        </div>
        <div class="px-5 py-2.5 text-xs text-neutral-500 border-t border-neutral-100">
          When you stop, the transcript will be ${modeWord(R.mode)}${R.mode === "summarized" ? ` as <b class="text-ink">${formatLabel(R.format)}</b>` : ""} and added to the right Clinical Notes. You can leave this page — recording continues.
        </div>
      </div>`;
  }

  if (mine) {
    const steps = [
      { key: "transcribing", label: "Transcribing audio" },
      ...(R.mode === "summarized" ? [{ key: "summarizing", label: `Summarizing as ${formatLabel(R.format)}` }] : []),
      { key: "routing", label: "Adding to History, Results & Recommendations" }
    ];
    const cur = steps.findIndex(s => s.key === R.phase);
    return `
      <div class="card px-5 py-4">
        <div class="flex items-center gap-2 mb-3">
          <i data-lucide="sparkles" class="w-4 h-4 text-primary-600"></i>
          <span class="text-sm font-semibold text-ink">Processing recording</span>
        </div>
        <ol class="flex flex-col gap-2">
          ${steps.map((s, i) => `
            <li class="flex items-center gap-2.5 text-sm ${i > cur ? "text-neutral-400" : "text-ink"}">
              ${i < cur ? `<i data-lucide="circle-check" class="w-4 h-4 text-primary-600"></i>`
                : i === cur ? `<i data-lucide="loader-circle" class="w-4 h-4 text-primary-600 animate-spin"></i>`
                : `<i data-lucide="circle" class="w-4 h-4"></i>`}
              ${s.label}${i === cur ? "…" : ""}
            </li>`).join("")}
        </ol>
      </div>`;
  }

  const recs = AppState.recordings.filter(r => r.visitId === v.id);
  return `
    <div class="card overflow-visible relative">
      <div class="px-5 py-4 flex items-center gap-4 flex-wrap">
        <span class="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center shrink-0"><i data-lucide="sparkles" class="w-5 h-5"></i></span>
        <div class="flex-1 min-w-[240px]">
          <div class="text-sm font-semibold text-ink">Appointment Dictation</div>
          <div class="text-xs text-neutral-500 mt-0.5">Record the whole appointment and AI fills in the Clinical Notes — summarized or as a raw transcript.${recs.length ? ` <span class="text-neutral-400">· ${recs.length} recording${recs.length > 1 ? "s" : ""} this visit</span>` : ""}</div>
        </div>
        <div class="relative" data-recsetup-root>
          <button class="btn btn-primary" ${elsewhere ? "disabled" : ""} onclick="toggleRecSetup()" title="${elsewhere ? "Another appointment is being recorded" : ""}">
            <i data-lucide="mic" class="w-4 h-4"></i>Record appointment
          </button>
          ${recSetup.open ? renderRecSetup(v) : ""}
        </div>
      </div>
      ${elsewhere ? `<div class="px-5 py-2.5 text-xs text-amber-800 bg-amber-50 border-t border-amber-100 rounded-b-xl">Another appointment is being recorded. Stop it from the recording bar to start a new one.</div>` : ""}
    </div>`;
}

function renderRecSetup(v) {
  const radio = (mode, title, desc) => `
    <label class="flex gap-3 p-3 rounded-lg border cursor-pointer ${recSetup.mode === mode ? "border-primary-600 bg-primary-50/60" : "border-neutral-200 hover:bg-neutral-50"}">
      <input type="radio" name="rec-mode" class="mt-0.5" ${recSetup.mode === mode ? "checked" : ""} onchange="recSetup.mode='${mode}';refreshRecordingViews()">
      <div><div class="text-sm font-medium text-ink">${title}</div><div class="text-xs text-neutral-500 mt-0.5">${desc}</div></div>
    </label>`;
  return `
    <div class="menu absolute right-0 top-full mt-2 w-[380px] z-40 p-4 flex flex-col gap-4">
      <div>
        <div class="text-xs font-semibold text-neutral-500 mb-1.5">Microphone</div>
        <div class="flex items-center gap-2">
          <select class="input flex-1" onchange="recSetup.mic=this.value">${MICROPHONES.map(m => `<option ${m === recSetup.mic ? "selected" : ""}>${m}</option>`).join("")}</select>
          <span class="level-meter level-meter-sm" title="Input level"><i></i><i></i><i></i><i></i><i></i></span>
        </div>
        <div class="text-[11px] text-neutral-400 mt-1.5">Make sure the microphone is working before you start.</div>
      </div>
      <div class="flex flex-col gap-2">
        <div class="text-xs font-semibold text-neutral-500">When the recording is finished</div>
        ${radio("summarized", "Summarize into notes", "AI writes concise notes for each section. The raw transcript is kept.")}
        ${radio("raw", "Add raw transcript", "The verbatim transcript goes into each section. Summarize later if you like.")}
      </div>
      ${recSetup.mode === "summarized" ? `
        <div>
          <div class="text-xs font-semibold text-neutral-500 mb-1.5">Summary format</div>
          <div class="grid grid-cols-4 gap-1 p-0.5 bg-neutral-100 rounded-lg">
            ${NOTE_FORMATS.map(f => `<button onclick="recSetup.format='${f.key}';refreshRecordingViews()" class="h-7 rounded-md text-xs font-semibold ${recSetup.format === f.key ? "bg-white text-ink shadow-card" : "text-neutral-500 hover:text-ink"}">${f.label}</button>`).join("")}
          </div>
        </div>` : ""}
      <button class="btn btn-primary w-full" onclick="NotesRecorder.start('${v.id}')"><span class="w-2 h-2 rounded-full bg-red-400"></span>Start recording</button>
      <div class="text-[11px] text-neutral-400 -mt-2 text-center">Patient consent to record should be obtained per clinic policy.</div>
    </div>`;
}

function toggleRecSetup() { recSetup.open = !recSetup.open; refreshRecordingViews(); }

document.addEventListener("click", (e) => {
  if (!recSetup.open) return;
  if (e.target.closest && e.target.closest("[data-recsetup-root]")) return;
  recSetup.open = false; refreshRecordingViews();
});

// ─── Persistent recording pill (top bar) ────────────────────────────────────────
function updateRecPill() {
  const pill = document.getElementById("rec-pill");
  if (!pill) return;
  const R = NotesRecorder;
  if (!R.active || currentVisitId() === R.visitId) { pill.classList.add("hidden"); pill.innerHTML = ""; return; }
  const v = getVisit(R.visitId); const p = getPatientById(v.patientId);
  pill.classList.remove("hidden");
  pill.innerHTML = R.phase === "recording" ? `
      <span class="rec-dot"></span>
      <button class="text-left leading-tight" onclick="router.navigateTo('outcome/${v.id}')" title="Open outcome">
        <span class="block text-[11px] font-semibold uppercase tracking-wider text-red-600">Recording</span>
        <span class="block text-xs font-medium text-ink">${p.firstName} ${p.lastName}</span>
      </button>
      <span class="text-sm font-semibold tabular-nums text-ink" data-rec-timer>${fmtDuration(R.elapsed())} / 30:00</span>
      <button class="btn btn-sm bg-red-600 text-white hover:bg-red-700" onclick="NotesRecorder.stop()"><i data-lucide="square" class="w-3 h-3 fill-current"></i>Stop</button>`
    : `
      <i data-lucide="loader-circle" class="w-4 h-4 text-primary-600 animate-spin"></i>
      <span class="text-xs font-medium text-ink">Adding notes for ${p.firstName} ${p.lastName}…</span>`;
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function refreshRecordingViews() {
  const vId = currentVisitId();
  const card = document.getElementById("dictation-card");
  if (card && vId) {
    card.innerHTML = renderDictationCard(getVisit(vId));
    rerenderAllNotes(); // Dictate buttons reflect mic availability
  }
  if (router.getCurrentRoute() === "scheduler") router.rerenderCurrentScreen();
  updateRecPill();
  if (typeof lucide !== "undefined") lucide.createIcons();
}

window.addEventListener("hashchange", () => { recSetup.open = false; setTimeout(updateRecPill, 0); });
