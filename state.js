// Patient Comms Prototype — Mutable Runtime State

const STORAGE_KEY = "patientCommsState";

// ─── Deep copy utility ──────────────────────────────────────────────────────────
function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// ─── Initialize state ───────────────────────────────────────────────────────────
let AppState;

function migrateState(state) {
  const toggles = state.clinicSettings && state.clinicSettings.eventToggles;
  if (toggles) {
    Object.keys(toggles).forEach(key => {
      if (typeof toggles[key] === "boolean") {
        toggles[key] = { enabled: toggles[key], channels: ["sms", "email"] };
      }
    });
  }
  const cadence = state.clinicSettings && state.clinicSettings.cadence;
  if (cadence && !Array.isArray(cadence.reminders)) {
    const reminders = [];
    if (cadence.firstReminderDaysBefore) reminders.push({ daysBefore: cadence.firstReminderDaysBefore, channels: ["sms", "email"] });
    if (cadence.secondReminderDaysBefore) reminders.push({ daysBefore: cadence.secondReminderDaysBefore, channels: ["sms", "email"] });
    cadence.reminders = reminders;
    delete cadence.reminderCount;
    delete cadence.firstReminderDaysBefore;
    delete cadence.secondReminderDaysBefore;
  }
  const stalePatterns = [/Reply STOP to opt out/i, /Please reply YES/i, /\bReply YES\b/i, /Reply START/i];
  if (state.templates && Array.isArray(state.templates)) {
    state.templates.forEach(tmpl => {
      const canonical = INITIAL_DATA.templates.find(t => t.id === tmpl.id);
      if (!canonical) return;
      if (stalePatterns.some(p => p.test(tmpl.bodyText))) {
        tmpl.bodyText = canonical.bodyText;
        tmpl.lockedFooter = canonical.lockedFooter;
      }
      if (typeof tmpl.lockedFooter === "string" && canonical.lockedFooter && typeof canonical.lockedFooter === "object") {
        tmpl.lockedFooter = canonical.lockedFooter;
        tmpl.bodyText = canonical.bodyText;
      }
    });
  }
  return state;
}

function initState() {
  // Clear localStorage on every page load to reset to pristine data
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    // localStorage unavailable — degrade silently
  }
  // Always load fresh data from INITIAL_DATA
  AppState = deepCopy(INITIAL_DATA);
}

initState();

// ─── Persist + re-render ────────────────────────────────────────────────────────
function commitChange() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(AppState));
  } catch (e) {
    // Silently degrade
  }
  if (typeof router !== "undefined" && router.rerenderCurrentScreen) {
    router.rerenderCurrentScreen();
  }
}

function persistState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(AppState));
  } catch (e) {}
}

function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  AppState = deepCopy(INITIAL_DATA);
  if (typeof router !== "undefined" && router.navigateTo) {
    router.navigateTo("dashboard");
  } else {
    location.hash = "#dashboard";
  }
  commitChange();
}

// ─── Query Helpers ──────────────────────────────────────────────────────────────

function getPatientById(id) {
  return AppState.patients.find(p => p.id === id) || null;
}

function getThreadById(id) {
  return AppState.threads.find(t => t.id === id) || null;
}

function getThreadForPatient(patientId) {
  return AppState.threads.find(t => t.patientId === patientId) || null;
}

function getMessagesForThread(threadId) {
  return AppState.messages
    .filter(m => m.threadId === threadId)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
}

function getLatestMessageForThread(threadId) {
  const msgs = getMessagesForThread(threadId);
  return msgs.length ? msgs[msgs.length - 1] : null;
}

function getAppointmentsForPatient(patientId) {
  return AppState.appointments.filter(a => a.patientId === patientId);
}

function getAppointmentById(id) {
  return AppState.appointments.find(a => a.id === id) || null;
}

function getNextAppointmentForPatient(patientId) {
  const demoDate = new Date(AppState.demoDate + "T00:00:00");
  return AppState.appointments
    .filter(a => a.patientId === patientId && new Date(a.date + "T" + a.time) >= demoDate)
    .sort((a, b) => new Date(a.date + "T" + a.time) - new Date(b.date + "T" + b.time))[0] || null;
}

// ─── Inbox filters ──────────────────────────────────────────────────────────────

function getThreadsForDisplay(filter) {
  let threads = AppState.threads;

  const byRecency = (a, b) => {
    const aMsg = getLatestMessageForThread(a.id);
    const bMsg = getLatestMessageForThread(b.id);
    const aTime = aMsg ? new Date(aMsg.timestamp) : 0;
    const bTime = bMsg ? new Date(bMsg.timestamp) : 0;
    return bTime - aTime;
  };

  switch (filter) {
    case "unread":
      threads = threads.filter(t => t.unread && !t.archived);
      break;
    case "read":
      threads = threads.filter(t => !t.unread && !t.archived);
      break;
    case "starred":
      threads = threads.filter(t => t.starred);
      break;
    case "archived":
      threads = threads.filter(t => t.archived);
      break;
    case "failed": {
      const failedThreadIds = new Set(
        AppState.messages.filter(m => m.status === "failed").map(m => m.threadId)
      );
      threads = threads.filter(t => failedThreadIds.has(t.id) && !t.archived);
      break;
    }
    case "at-risk": {
      const atRiskPatientIds = new Set(getAtRiskAppointments().map(a => a.patientId));
      threads = threads.filter(t => atRiskPatientIds.has(t.patientId) && !t.archived);
      break;
    }
    case "reschedule": {
      const reschedulePatientIds = new Set(getNeedsRescheduleAppointments().map(a => a.patientId));
      threads = threads.filter(t => reschedulePatientIds.has(t.patientId) && !t.archived);
      break;
    }
    case "no-show": {
      const noShowPatientIds = new Set(getNoShowAppointments().map(a => a.patientId));
      threads = threads.filter(t => noShowPatientIds.has(t.patientId) && !t.archived);
      break;
    }
    default: {
      return threads.filter(t => !t.archived).sort(byRecency);
    }
  }

  return threads.sort(byRecency);
}

// ─── Dashboard counts ───────────────────────────────────────────────────────────

function getUnreadCount() {
  return AppState.threads.filter(t => t.unread && !t.archived).length;
}

function getReadCount() {
  return AppState.threads.filter(t => !t.unread && !t.archived).length;
}

function getStarredCount() {
  return AppState.threads.filter(t => t.starred).length;
}

function getFailedCount() {
  const failedThreadIds = new Set(
    AppState.messages.filter(m => m.status === "failed").map(m => m.threadId)
  );
  return AppState.threads.filter(t => failedThreadIds.has(t.id) && !t.archived).length;
}

function isThreadFailed(thread) {
  return AppState.messages.some(m => m.threadId === thread.id && m.status === "failed");
}

function getAtRiskCount() {
  const atRiskPatientIds = new Set(getAtRiskAppointments().map(a => a.patientId));
  return AppState.threads.filter(t => atRiskPatientIds.has(t.patientId) && !t.archived).length;
}

function getRescheduleCount() {
  const reschedulePatientIds = new Set(getNeedsRescheduleAppointments().map(a => a.patientId));
  return AppState.threads.filter(t => reschedulePatientIds.has(t.patientId) && !t.archived).length;
}

function getNoShowCount() {
  const noShowPatientIds = new Set(getNoShowAppointments().map(a => a.patientId));
  return AppState.threads.filter(t => noShowPatientIds.has(t.patientId) && !t.archived).length;
}


function getAtRiskAppointments() {
  const demoDate = new Date(AppState.demoDate + "T00:00:00");
  const tomorrow = new Date(demoDate);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(23, 59, 59);

  return AppState.appointments.filter(a => {
    if (a.state !== "Not Confirmed" || a.muted) return false;
    const apptDate = new Date(a.date + "T" + a.time);
    return apptDate >= demoDate && apptDate <= tomorrow;
  });
}

function getNeedsRescheduleAppointments() {
  return AppState.appointments.filter(a =>
    (a.state === "Cancelled" && a.needsReschedule === true) || a.state === "Reschedule"
  );
}

function getNoShowAppointments() {
  return AppState.appointments.filter(a => a.state === "No-Show");
}

// ─── Utility ────────────────────────────────────────────────────────────────────

function generateId(prefix) {
  return prefix + Date.now() + Math.random().toString(36).substr(2, 5);
}

function formatTimestamp(isoString) {
  const d = new Date(isoString);
  const month = d.toLocaleString("en-US", { month: "short" });
  const day = d.getDate();
  const hours = d.getHours();
  const mins = d.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  const h = hours % 12 || 12;
  return `${month} ${day}, ${h}:${mins} ${ampm}`;
}

function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function formatTime(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${m.toString().padStart(2, "0")} ${ampm}`;
}
