// Patient Comms Prototype — shared UI helpers (design system)
// Status pills and small badges used across screens. Classes come from the
// component layer in index.html (.pill, .pill-success, ...).

const UI = (function () {
  const APPT_STATES = {
    Confirmed:       ["pill-success", "check"],
    Arrived:         ["pill-info",    "door-open"],
    Completed:       ["pill-success", "circle-check"],
    "Not Confirmed": ["pill-warning", "clock"],
    Reschedule:      ["pill-warning", "calendar-clock"],
    Cancelled:       ["pill-danger",  "x"],
    "No-Show":       ["pill-danger",  "user-x"]
  };

  const DELIVERY = {
    delivered: ["pill-success", "check-check", "Delivered"],
    sent:      ["pill-neutral", "check",       "Sent"],
    pending:   ["pill-warning", "clock",       "Pending"],
    failed:    ["pill-danger",  "circle-alert", "Failed"]
  };

  function icon(name, cls = "w-3 h-3") {
    return `<i data-lucide="${name}" class="${cls}"></i>`;
  }

  // Appointment state: Confirmed, Not Confirmed, Reschedule, Cancelled, Completed, No-Show
  function apptStatus(state) {
    const [cls, ic] = APPT_STATES[state] || ["pill-neutral", "circle-dashed"];
    return `<span class="pill ${cls}">${icon(ic)}${state}</span>`;
  }

  // Message delivery status: delivered, sent, pending, failed
  function delivery(status) {
    const [cls, ic, label] = DELIVERY[status] || ["pill-neutral", "circle-dashed", status];
    return `<span class="pill ${cls}">${icon(ic)}${label}</span>`;
  }

  // Channel: sms | email
  function channel(ch) {
    return ch === "email"
      ? `<span class="pill pill-neutral">${icon("mail")}Email</span>`
      : `<span class="pill bg-primary-50 text-primary-700">${icon("message-square")}SMS</span>`;
  }

  // Message event key, e.g. APPOINTMENT_REMINDER → "Appointment reminder"
  function event(evt) {
    const label = String(evt || "").toLowerCase().replace(/_/g, " ").replace(/^./, c => c.toUpperCase());
    return `<span class="inline-flex px-2 py-0.5 rounded-md text-xs font-medium bg-neutral-100 text-neutral-700 whitespace-nowrap">${label}</span>`;
  }

  // Direction: outbound | inbound
  function direction(dir) {
    return dir === "outbound"
      ? `<span class="inline-flex items-center gap-1 text-xs font-medium text-primary-700">${icon("arrow-up-right", "w-3.5 h-3.5")}Out</span>`
      : `<span class="inline-flex items-center gap-1 text-xs font-medium text-neutral-600">${icon("arrow-down-left", "w-3.5 h-3.5")}In</span>`;
  }

  // Generic on/off state
  function toggleState(on, onLabel = "Enabled", offLabel = "Disabled") {
    return on
      ? `<span class="pill pill-success">${icon("check")}${onLabel}</span>`
      : `<span class="pill pill-neutral">${offLabel}</span>`;
  }

  // Initials avatar
  function avatar(first, last, size = "w-8 h-8 text-xs") {
    return `<div class="${size} rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold shrink-0">${(first || "")[0] || ""}${(last || "")[0] || ""}</div>`;
  }

  return { icon, apptStatus, delivery, channel, event, direction, toggleState, avatar };
})();
