// AI Notes — Scheduler (read-only Day / Week calendar → Appointment Outcome)

let schedView = "day";            // "day" | "week"
let schedDate = "2026-05-07";     // focused day (demo "today")
let schedProviders = null;        // Set of visible provider ids (null = all)

const SCHED_START = 8 * 60;       // 8:00
const SCHED_END = 17 * 60;        // 17:00
const SCHED_ROW_PX = 30;          // px per 15 min in day view

const PROVIDER_TONES = {
  primary: { block: "bg-primary-50 border-primary-500 hover:bg-primary-100", dot: "bg-primary-500", text: "text-primary-800" },
  sky:     { block: "bg-sky-50 border-sky-500 hover:bg-sky-100",             dot: "bg-sky-500",     text: "text-sky-900" },
  amber:   { block: "bg-amber-50 border-amber-500 hover:bg-amber-100",       dot: "bg-amber-500",   text: "text-amber-900" }
};

function schedProvider(id) { return AppState.noteProviders.find(p => p.id === id); }
function schedMinutes(time) { const [h, m] = time.split(":").map(Number); return h * 60 + m; }
function schedFmtTime(min) {
  const h = Math.floor(min / 60), m = min % 60;
  const hh = ((h + 11) % 12) + 1;
  return `${hh}${m ? ":" + String(m).padStart(2, "0") : ""} ${h < 12 ? "AM" : "PM"}`;
}
function schedAddDays(date, n) {
  const d = new Date(date + "T12:00:00"); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function schedWeekDays(date) {
  const d = new Date(date + "T12:00:00");
  const monday = schedAddDays(date, -((d.getDay() + 6) % 7));
  return [0, 1, 2, 3, 4].map(i => schedAddDays(monday, i));
}
function schedDayLabel(date, opts) {
  return new Date(date + "T12:00:00").toLocaleDateString("en-US", opts || { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

// Has this visit got AI-written notes or a recording?
function visitAiState(visitId) {
  const hasRec = AppState.recordings.some(r => r.visitId === visitId);
  const out = AppState.outcomes[visitId];
  const hasAi = out && Object.values(out.notes || {}).some(n => n.ai);
  return { hasRec, hasAi };
}

function schedVisible(v) {
  return !schedProviders || schedProviders.has(v.providerId);
}

router.registerScreen("scheduler", function (container) {
  const today = AppState.demoDate;
  const visits = AppState.schedule.filter(schedVisible);
  const providers = AppState.noteProviders;
  const days = schedView === "day" ? [schedDate] : schedWeekDays(schedDate);
  const rangeLabel = schedView === "day"
    ? schedDayLabel(schedDate)
    : `${schedDayLabel(days[0], { month: "short", day: "numeric" })} – ${schedDayLabel(days[4], { month: "short", day: "numeric", year: "numeric" })}`;

  const dayVisits = AppState.schedule.filter(v => v.date === schedDate);
  const stats = {
    total: dayVisits.length,
    done: dayVisits.filter(v => v.status === "Completed").length,
    ai: dayVisits.filter(v => { const s = visitAiState(v.id); return s.hasRec || s.hasAi; }).length
  };

  container.innerHTML = `
    <div class="max-w-[1400px] mx-auto flex flex-col gap-4 h-full">
      <div class="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div class="section-label mb-1">Scheduler</div>
          <h2>${rangeLabel}</h2>
        </div>
        <div class="flex items-center gap-2">
          <button class="btn btn-secondary" onclick="resetNotesDemo()" title="Restore the demo to its starting state">
            <i data-lucide="rotate-ccw" class="w-4 h-4"></i>Reset demo
          </button>
        </div>
      </div>

      <div class="card flex items-center gap-3 px-3 py-2.5 flex-wrap">
        <div class="flex items-center gap-1">
          <button class="btn-icon" onclick="schedShift(-1)" title="Previous"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
          <button class="btn btn-secondary btn-sm" onclick="schedGoToday()" ${schedDate === today && schedView === "day" ? "disabled" : ""}>Today</button>
          <button class="btn-icon" onclick="schedShift(1)" title="Next"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
        </div>
        <div class="inline-flex p-0.5 bg-neutral-100 rounded-lg">
          ${["day", "week"].map(v => `
            <button onclick="schedSetView('${v}')" class="h-7 px-3 rounded-md text-xs font-semibold capitalize ${schedView === v ? "bg-white text-ink shadow-card" : "text-neutral-500 hover:text-ink"}">${v}</button>
          `).join("")}
        </div>
        <div class="h-6 w-px bg-neutral-200"></div>
        <div class="flex items-center gap-1.5 flex-wrap">
          ${providers.map(p => {
            const on = !schedProviders || schedProviders.has(p.id);
            return `<button onclick="schedToggleProvider('${p.id}')" class="h-7 px-2.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 ${on ? "border-neutral-300 bg-white text-ink" : "border-dashed border-neutral-300 text-neutral-400"}">
              <span class="w-2 h-2 rounded-full ${on ? PROVIDER_TONES[p.color].dot : "bg-neutral-300"}"></span>${p.name}
            </button>`;
          }).join("")}
        </div>
        ${schedView === "day" ? `
          <div class="ml-auto flex items-center gap-4 text-xs text-neutral-500">
            <span><b class="text-ink font-semibold">${stats.total}</b> appointments</span>
            <span><b class="text-ink font-semibold">${stats.done}</b> completed</span>
            <span class="inline-flex items-center gap-1"><i data-lucide="sparkles" class="w-3.5 h-3.5 text-primary-600"></i><b class="text-ink font-semibold">${stats.ai}</b> with AI notes</span>
          </div>` : ""}
      </div>

      ${schedDate === today && schedView === "day" ? schedHeroCallout() : ""}

      <div class="card overflow-hidden flex-1 min-h-0 flex flex-col">
        ${schedView === "day" ? schedDayGrid(schedDate, visits, providers) : schedWeekGrid(days, visits)}
      </div>
    </div>
  `;
  if (typeof lucide !== "undefined") lucide.createIcons();
  const scroller = container.querySelector("[data-sched-scroll]");
  if (scroller) scroller.scrollTop = Math.max(0, (9 * 60 - SCHED_START) / 15 * SCHED_ROW_PX - 10);
});

// Points the viewer at the next scripted visit, reflecting where it stands.
function schedHeroCallout() {
  const R = typeof NotesRecorder !== "undefined" ? NotesRecorder : {};
  const recV = R.active ? AppState.schedule.find(x => x.id === R.visitId) : null;
  const v = recV || ["v-eval", "v-fit", "v-fu"].map(id => AppState.schedule.find(x => x.id === id))
    .find(x => !(AppState.outcomes[x.id] && AppState.outcomes[x.id].saved));
  if (!v) return "";
  const p = getPatientById(v.patientId);
  const ai = visitAiState(v.id);
  let title, sub, icon = "sparkles", cta = "Open outcome";
  if (recV) {
    title = `Recording ${p.firstName} ${p.lastName}'s ${v.type.toLowerCase()}`;
    sub = R.phase === "recording" ? "The recording keeps going while you browse. Stop it from the bar at the top." : "Writing the clinical notes…";
    icon = "audio-lines";
  } else if (ai.hasAi || ai.hasRec) {
    title = `${p.firstName} ${p.lastName}'s notes are ready for review`;
    sub = "Check the AI notes, compare them with the original, then save the outcome.";
    cta = "Review notes";
  } else {
    title = v.status === "Arrived" ? `${p.firstName} ${p.lastName} has arrived for a ${v.type.toLowerCase()}` : `Up next: ${p.firstName} ${p.lastName} · ${v.type} at ${schedFmtTime(schedMinutes(v.time))}`;
    sub = "Open the outcome to record the appointment and let AI write the clinical notes.";
  }
  return `
    <div class="rounded-xl border ${recV ? "border-red-200 from-red-50" : "border-primary-200 from-primary-50"} bg-gradient-to-r to-white px-4 py-3 flex items-center gap-3">
      <span class="w-9 h-9 rounded-lg ${recV ? "bg-red-600" : "bg-primary-600"} text-white flex items-center justify-center shrink-0"><i data-lucide="${icon}" class="w-4 h-4"></i></span>
      <div class="flex-1 min-w-0">
        <div class="text-sm font-semibold text-ink">${title}</div>
        <div class="text-xs text-neutral-500">${sub}</div>
      </div>
      <button class="btn btn-primary" onclick="router.navigateTo('outcome/${v.id}')">${cta}<i data-lucide="arrow-right" class="w-4 h-4"></i></button>
    </div>`;
}

function schedBlock(v, compact) {
  const p = getPatientById(v.patientId);
  const prov = schedProvider(v.providerId);
  const tone = PROVIDER_TONES[prov.color];
  const ai = visitAiState(v.id);
  const recording = typeof NotesRecorder !== "undefined" && NotesRecorder.active && NotesRecorder.visitId === v.id;
  const muted = v.status === "Cancelled" || v.status === "No-Show";
  const statusDot = {
    Completed: "bg-primary-600", Arrived: "bg-sky-500", Confirmed: "bg-neutral-400",
    "Not Confirmed": "bg-amber-500", "No-Show": "bg-red-500"
  }[v.status] || "bg-neutral-400";
  const icons = `
    ${recording ? `<span class="rec-dot" title="Recording"></span>` : ""}
    ${ai.hasRec ? `<i data-lucide="audio-lines" class="w-3 h-3 opacity-70" title="Recorded"></i>` : ""}
    ${ai.hasAi ? `<i data-lucide="sparkles" class="w-3 h-3 opacity-70" title="AI notes"></i>` : ""}`;
  return `
    <button onclick="router.navigateTo('outcome/${v.id}')"
      class="sched-block w-full h-full text-left rounded-md border-l-[3px] ${tone.block} ${tone.text} px-2 py-1 overflow-hidden transition-colors ${muted ? "opacity-50 line-through" : ""} ${v.scripted ? "ring-1 ring-inset ring-primary-300/60" : ""}">
      <div class="flex items-center gap-1 text-[11px] font-medium opacity-80">
        <span class="w-1.5 h-1.5 rounded-full ${statusDot}" title="${v.status}"></span>
        ${schedFmtTime(schedMinutes(v.time))}${compact ? "" : ` · ${v.length} min`}
        <span class="ml-auto flex items-center gap-1">${icons}</span>
      </div>
      <div class="text-xs font-semibold truncate">${p.firstName} ${p.lastName}</div>
      ${v.length >= 45 || !compact ? `<div class="text-[11px] truncate opacity-80">${v.type}</div>` : ""}
    </button>`;
}

function schedTimeGutter() {
  let html = "";
  for (let m = SCHED_START; m < SCHED_END; m += 60) {
    html += `<div class="relative text-[11px] text-neutral-400 text-right pr-2" style="height:${SCHED_ROW_PX * 4}px"><span class="relative -top-2">${m === SCHED_START ? "" : schedFmtTime(m)}</span></div>`;
  }
  return html;
}

function schedGridLines() {
  let html = "";
  for (let m = SCHED_START; m < SCHED_END; m += 30) {
    html += `<div class="border-t ${m % 60 === 0 ? "border-neutral-200" : "border-neutral-100 border-dashed"}" style="height:${SCHED_ROW_PX * 2}px"></div>`;
  }
  return html;
}

function schedNowLine(date) {
  if (date !== AppState.demoDate) return "";
  const now = new Date(NOTES_DEMO_NOW);
  const min = now.getHours() * 60 + now.getMinutes();
  const top = (min - SCHED_START) / 15 * SCHED_ROW_PX;
  return `<div class="absolute left-0 right-0 z-20 pointer-events-none" style="top:${top}px"><div class="h-px bg-red-500"></div><div class="absolute -left-1 -top-1 w-2 h-2 rounded-full bg-red-500"></div></div>`;
}

function schedPlace(v, inner) {
  const top = (schedMinutes(v.time) - SCHED_START) / 15 * SCHED_ROW_PX;
  const h = v.length / 15 * SCHED_ROW_PX;
  return `<div class="absolute left-1 right-1 z-10" style="top:${top + 1}px;height:${h - 2}px">${inner}</div>`;
}

function schedDayGrid(date, visits, providers) {
  const cols = providers.filter(p => !schedProviders || schedProviders.has(p.id));
  const height = (SCHED_END - SCHED_START) / 15 * SCHED_ROW_PX;
  return `
    <div class="grid border-b border-neutral-200 bg-white" style="grid-template-columns:64px repeat(${cols.length}, minmax(0,1fr))">
      <div></div>
      ${cols.map(p => `
        <div class="px-3 py-2.5 border-l border-neutral-200 flex items-center gap-2">
          <span class="w-6 h-6 rounded-full ${PROVIDER_TONES[p.color].dot} text-white text-[10px] font-semibold flex items-center justify-center">${p.name.split(" ").slice(-2).map(s => s[0]).join("")}</span>
          <span class="text-sm font-semibold text-ink">${p.name}</span>
          <span class="ml-auto text-xs text-neutral-400">${visits.filter(v => v.date === date && v.providerId === p.id).length} appts</span>
        </div>`).join("")}
    </div>
    <div class="overflow-auto flex-1" data-sched-scroll style="max-height:calc(100vh - 330px)">
      <div class="grid relative" style="grid-template-columns:64px repeat(${cols.length}, minmax(0,1fr))">
        <div class="pt-0">${schedTimeGutter()}</div>
        ${cols.map(p => `
          <div class="relative border-l border-neutral-200" style="height:${height}px">
            <div class="absolute inset-0">${schedGridLines()}</div>
            ${schedNowLine(date)}
            ${visits.filter(v => v.date === date && v.providerId === p.id).map(v => schedPlace(v, schedBlock(v, false))).join("")}
          </div>`).join("")}
      </div>
    </div>`;
}

function schedWeekGrid(days, visits) {
  const height = (SCHED_END - SCHED_START) / 15 * SCHED_ROW_PX;
  return `
    <div class="grid border-b border-neutral-200 bg-white" style="grid-template-columns:64px repeat(5, minmax(0,1fr))">
      <div></div>
      ${days.map(d => {
        const isToday = d === AppState.demoDate;
        return `<button onclick="schedOpenDay('${d}')" class="px-3 py-2 border-l border-neutral-200 text-left hover:bg-neutral-50">
          <div class="text-[11px] font-semibold uppercase tracking-wider ${isToday ? "text-primary-600" : "text-neutral-400"}">${schedDayLabel(d, { weekday: "short" })}</div>
          <div class="text-lg font-semibold ${isToday ? "text-primary-600" : "text-ink"}">${schedDayLabel(d, { day: "numeric" })}</div>
        </button>`;
      }).join("")}
    </div>
    <div class="overflow-auto flex-1" data-sched-scroll style="max-height:calc(100vh - 300px)">
      <div class="grid relative" style="grid-template-columns:64px repeat(5, minmax(0,1fr))">
        <div>${schedTimeGutter()}</div>
        ${days.map(d => {
          const dayV = visits.filter(v => v.date === d);
          return `<div class="relative border-l border-neutral-200" style="height:${height}px">
            <div class="absolute inset-0">${schedGridLines()}</div>
            ${schedNowLine(d)}
            ${dayV.map(v => schedPlaceWeek(v, dayV)).join("")}
          </div>`;
        }).join("")}
      </div>
    </div>`;
}

// Week view: overlapping visits from different providers sit side by side
function schedPlaceWeek(v, dayV) {
  const s = schedMinutes(v.time), e = s + v.length;
  const overlapping = dayV.filter(o => { const os = schedMinutes(o.time), oe = os + o.length; return os < e && oe > s; });
  const lanes = AppState.noteProviders.map(p => p.id).filter(id => overlapping.some(o => o.providerId === id));
  const lane = lanes.indexOf(v.providerId), count = lanes.length;
  const top = (s - SCHED_START) / 15 * SCHED_ROW_PX;
  const h = v.length / 15 * SCHED_ROW_PX;
  return `<div class="absolute z-10" style="top:${top + 1}px;height:${h - 2}px;left:calc(${(lane / count) * 100}% + 2px);width:calc(${100 / count}% - 4px)">${schedBlock(v, true)}</div>`;
}

function schedSetView(v) { schedView = v; router.rerenderCurrentScreen(); }
function schedShift(n) { schedDate = schedAddDays(schedDate, schedView === "day" ? n : n * 7); router.rerenderCurrentScreen(); }
function schedGoToday() { schedDate = AppState.demoDate; schedView = "day"; router.rerenderCurrentScreen(); }
function schedOpenDay(d) { schedDate = d; schedView = "day"; router.rerenderCurrentScreen(); }
function schedToggleProvider(id) {
  if (!schedProviders) schedProviders = new Set(AppState.noteProviders.map(p => p.id));
  if (schedProviders.has(id)) { if (schedProviders.size > 1) schedProviders.delete(id); }
  else schedProviders.add(id);
  if (schedProviders.size === AppState.noteProviders.length) schedProviders = null;
  router.rerenderCurrentScreen();
}

// Restore only the AI Notes slice of state, staying on the current screen
function resetNotesDemo() {
  if (typeof NotesRecorder !== "undefined") NotesRecorder.hardStop();
  const fresh = deepCopy(INITIAL_DATA);
  AppState.schedule = fresh.schedule;
  AppState.outcomes = fresh.outcomes;
  AppState.recordings = fresh.recordings;
  schedView = "day"; schedDate = AppState.demoDate; schedProviders = null;
  if (typeof resetOutcomeUi === "function") resetOutcomeUi();
  persistState();
  router.rerenderCurrentScreen();
  showToast("Demo reset to its starting state", "info");
}
