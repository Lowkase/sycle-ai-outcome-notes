// Patient Comms Prototype — Scenario Controller

// ─── Toast System (global) ──────────────────────────────────────────────────────

function showToast(message, type) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const colors = {
    success: "bg-primary-600",
    warning: "bg-amber-600",
    error: "bg-red-600",
    info: "bg-neutral-800"
  };
  const icons = {
    success: "✓",
    warning: "⚠",
    error: "✕",
    info: "ℹ"
  };
  const toast = document.createElement("div");
  toast.className = `${colors[type] || colors.info} text-white pl-3 pr-4 py-3 rounded-xl shadow-pop text-sm font-medium flex items-center gap-2.5 toast-enter`;
  toast.innerHTML = `<span class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold shrink-0">${icons[type] || icons.info}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.remove("toast-enter");
    toast.classList.add("toast-exit");
    setTimeout(() => toast.remove(), 200);
  }, 3000);
}

// ─── Controller State ───────────────────────────────────────────────────────────

let controllerPatientId = null;
let controllerThreadActive = false;

// ─── Appointment Auto-Resolver ──────────────────────────────────────────────────

function resolveControllerApptId() {
  const thread = getThreadForPatient(controllerPatientId);
  if (thread) {
    const msgs = getMessagesForThread(thread.id);
    const withAppt = [...msgs].reverse().find(m => m.appointmentId);
    if (withAppt) return withAppt.appointmentId;
  }
  const nextAppt = getNextAppointmentForPatient(controllerPatientId);
  return nextAppt ? nextAppt.id : null;
}

// ─── Multi-Appointment Context Helper ─────────────────────────────────────────

function getMultiApptContext(patientId) {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return { isMulti: false, appts: [appt] };
  const sameDay = AppState.appointments.filter(a => a.patientId === patientId && a.date === appt.date);
  return { isMulti: sameDay.length > 1, appts: sameDay, date: appt.date };
}

// ─── Patient Action Context Resolver ───────────────────────────────────────────

function friendlyHint(ev, msg) {
  const byStaff = !!msg.staffMember;
  switch (ev) {
    case "APPOINTMENT_CONFIRMATION": return byStaff ? "Staff confirmed appointment" : "System sent confirmation request";
    case "APPOINTMENT_REMINDER":     return "System sent appointment reminder";
    case "APPOINTMENT_RESCHEDULED":  return "System sent reschedule notification";
    case "APPOINTMENT_CANCELLED":    return byStaff ? "Staff cancelled appointment" : "System sent cancellation notice";
    case "APPOINTMENT_NO_SHOW":      return "System sent no-show notice";
    case "APPOINTMENT_COMPLETED":    return "System sent post-visit message";
    case "APPOINTMENT_CREATED":      return "Staff created appointment";
    case "INDIVIDUAL_MESSAGE":       return byStaff ? "Staff sent individual message" : "Patient sent free-text message";
    case "CLINIC_BLAST":             return "System sent clinic blast";
    case "OPT_OUT":                  return "Patient opted out (STOP)";
    case "OPT_IN":                   return "Patient opted back in (START)";
    case "PATIENT_REPLY_ACK":        return "System acknowledged patient reply";
    default:                         return `Last: ${ev}`;
  }
}

function getEnabledPatientActions() {
  const none = { yes: false, no: false, reschedule: false, stop: false, start: false, freeText: false, hint: "No messages found" };

  const thread = getThreadForPatient(controllerPatientId);
  if (!thread) return { ...none, hint: "No thread found" };

  const msgs = getMessagesForThread(thread.id);
  if (!msgs.length) return { ...none, hint: "No messages yet" };

  const lastMsg = msgs[msgs.length - 1];

  // Inbound last: patient sent a free-text, no auto-reply fired. All disabled until staff responds.
  if (lastMsg.direction === "inbound") {
    return { ...none, hint: `Patient replied: "${lastMsg.body}" — awaiting staff response` };
  }

  // Outbound last: pure event-table lookup.
  if (lastMsg.status === "failed") {
    return { ...none, hint: "Delivery failure — resolve before continuing" };
  }

  const ev = lastMsg.messageEvent;
  const hint = friendlyHint(ev, lastMsg);

  switch (ev) {
    case "APPOINTMENT_CONFIRMATION":
      if (lastMsg.staffMember) {
        // Staff manually confirmed — no YES/NO/NEW needed
        return { yes: false, no: false, reschedule: false, stop: true, start: false, freeText: true, hint };
      }
      // System confirmation request — patient must reply
      return { yes: true, no: true, reschedule: true, stop: true, start: false, freeText: true, hint };

    case "PATIENT_REPLY_ACK":
      // Auto-response sent after any patient action (YES/NO/NEW/STOP/START).
      // Patient has already replied; no further patient action needed.
      return { yes: false, no: false, reschedule: false, stop: true, start: false, freeText: true, hint };

    case "OPT_OUT":
      // Legacy seed data threads that used OPT_OUT directly
      return { yes: false, no: false, reschedule: false, stop: false, start: true, freeText: false, hint };

    case "OPT_IN":
      // Legacy seed data threads that used OPT_IN directly
      return { yes: false, no: false, reschedule: false, stop: true, start: false, freeText: false, hint };

    default:
      // APPOINTMENT_REMINDER, RESCHEDULED (staff), CANCELLED (staff), CREATED,
      // NO_SHOW, COMPLETED, INDIVIDUAL_MESSAGE, CLINIC_BLAST — all outbound system/staff msgs
      return { yes: false, no: false, reschedule: false, stop: true, start: false, freeText: true, hint };
  }
}

// ─── Controller UI ───────────────────────────────────────────────────────────────

let controllerOpen = false;

function toggleController() {
  const panel = document.getElementById("controller-panel");
  const trigger = document.getElementById("controller-trigger");
  if (!panel) return;
  controllerOpen = !controllerOpen;
  panel.classList.toggle("controller-panel-open", controllerOpen);
  panel.classList.toggle("controller-panel-closed", !controllerOpen);
  document.body.classList.toggle("controller-open", controllerOpen);
  if (trigger) trigger.classList.toggle("hidden-trigger", controllerOpen);
}

function initController() {
  const panel = document.getElementById("controller-panel");
  if (!panel) return;
  panel.innerHTML = buildControllerContent();
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function buildControllerContent() {
  const patients = AppState.patients;
  const pa = controllerThreadActive ? getEnabledPatientActions() : { yes: false, no: false, reschedule: false, stop: false, start: false, freeText: false, hint: "" };
  const locked = !controllerThreadActive;

  const failureLocked = controllerThreadActive && (() => {
    const thread = getThreadForPatient(controllerPatientId);
    if (!thread) return false;
    const msgs = getMessagesForThread(thread.id);
    const lastOut = [...msgs].reverse().find(m => m.direction === "outbound");
    return lastOut?.status === "failed";
  })();

  const hasAppt = controllerThreadActive && !!resolveControllerApptId();

  const btnDisabled = "bg-neutral-100 text-neutral-400 cursor-not-allowed rounded-lg h-8 px-3 text-xs font-semibold";
  const btnLocked  = "bg-neutral-50 border border-dashed border-neutral-200 text-neutral-300 cursor-not-allowed rounded-lg h-8 px-3 text-xs font-semibold";

  const patientBtn = (enabled, activeClass, label, handler) =>
    locked
      ? `<button disabled class="${btnLocked}" title="Open a patient thread to enable actions">${label}</button>`
      : enabled
        ? `<button onclick="${handler}()" class="bg-white border ${activeClass} rounded-lg h-8 px-3 text-xs font-semibold shadow-sm transition-colors">${label}</button>`
        : `<button disabled class="${btnDisabled}" title="Not applicable for current message state">${label}</button>`;

  const sysBtn = (handler, activeClass, label, forceEnabled = false, requiresAppt = false) =>
    locked
      ? `<button disabled class="${btnLocked}" title="Open a patient thread to enable actions">${label}</button>`
      : (failureLocked && !forceEnabled)
        ? `<button disabled class="${btnDisabled}" title="Resolve delivery failure first">${label}</button>`
        : (requiresAppt && !hasAppt)
          ? `<button disabled class="${btnDisabled}" title="No upcoming appointment">${label}</button>`
          : `<button onclick="${handler}()" class="bg-white border ${activeClass} rounded-lg h-8 px-3 text-xs font-semibold shadow-sm transition-colors">${label}</button>`;

  return `
    <div class="flex flex-col h-full">
      <!-- Header -->
      <div class="flex items-center justify-between px-4 h-14 border-b border-neutral-200 bg-white shrink-0">
        <div class="flex items-center gap-2">
          <span class="w-7 h-7 rounded-lg bg-ink text-white flex items-center justify-center"><i data-lucide="sliders-horizontal" class="w-3.5 h-3.5"></i></span>
          <span class="font-semibold text-sm text-ink">Scenario Controller</span>
          <span class="pill pill-neutral">Demo</span>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="toggleController()" class="btn-icon -mr-1.5" title="Close"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
      </div>

      <!-- Scrollable content -->
      <div class="flex-1 overflow-auto px-4 py-4 space-y-5">

        <!-- Demo Date (hidden) -->
        <!--
        <div>
          <label class="section-label block mb-2">Demo Date</label>
          <div class="flex items-center gap-2 mt-1">
            <input type="date" id="ctrl-demo-date" value="${AppState.demoDate}"
              onchange="changeControllerDemoDate(this.value)"
              class="input input-sm flex-1">
          </div>
        </div>
        -->

        <!-- Patient display (read-only) -->
        <div>
          <label class="section-label block mb-2">Target Patient</label>
          ${(() => {
            if (locked) {
              return `<div class="flex items-center gap-2 text-sm text-neutral-400"><i data-lucide="mouse-pointer-click" class="w-4 h-4"></i>Open a thread to begin</div>`;
            }
            const p = patients.find(pt => pt.id === controllerPatientId);
            const name = p ? `${p.firstName} ${p.lastName}` : "Unknown";
            return `<div class="flex items-center gap-2.5">${UI.avatar(p ? p.firstName : "?", p ? p.lastName : "", "w-8 h-8 text-xs")}<span class="text-sm font-semibold text-ink">${name}</span></div>`;
          })()}
        </div>

        <!-- Divider -->
        <div class="border-t border-neutral-200"></div>

        <!-- Last Action -->
        <div>
          <label class="section-label block mb-2">Last Action</label>
          <p class="text-sm ${locked ? 'text-neutral-400' : 'text-neutral-700 px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200'}">${locked ? '—' : pa.hint}</p>
        </div>

        <!-- Divider -->
        <div class="border-t border-neutral-200"></div>

        <!-- Patient Actions -->
        <div>
          <label class="section-label block mb-2">Patient Actions</label>
          <div class="grid grid-cols-3 gap-2">
            ${patientBtn(pa.yes,       "border-primary-200 text-primary-700 hover:bg-primary-50 hover:border-primary-300", "YES",   "ctrlPatientYes")}
            ${patientBtn(pa.no,        "border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300", "NO",    "ctrlPatientNo")}
            ${patientBtn(pa.reschedule,"border-amber-200 text-amber-700 hover:bg-amber-50 hover:border-amber-300", "NEW",   "ctrlPatientNew")}
            ${patientBtn(pa.stop,      "border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300", "STOP",  "ctrlPatientStop")}
            ${patientBtn(pa.start,     "border-primary-200 text-primary-700 hover:bg-primary-50 hover:border-primary-300", "START", "ctrlPatientStart")}
          </div>
          <div class="mt-2">
            <div class="flex gap-2">
              <input id="ctrl-freetext" type="text" placeholder="Free text reply..."
                class="input input-sm flex-1 min-w-0${(locked || !pa.freeText) ? ' opacity-50 cursor-not-allowed bg-neutral-50' : ''}"
                ${(locked || !pa.freeText) ? 'disabled' : ''}
                onkeydown="if(event.key==='Enter') ctrlFreeText()">
              <button onclick="ctrlFreeText()" class="${(!locked && pa.freeText) ? 'btn btn-primary btn-sm' : 'btn btn-sm bg-neutral-100 text-neutral-400 cursor-not-allowed'}" ${(locked || !pa.freeText) ? 'disabled' : ''}>Send</button>
            </div>
          </div>
        </div>

        <!-- Divider -->
        <div class="border-t border-neutral-200"></div>

        <!-- System Events -->
        <div>
          <label class="section-label block mb-2">System Events</label>
          <div class="grid grid-cols-2 gap-2 mt-2">
            ${sysBtn("ctrlSendConfirmation", "border-primary-200 text-primary-700 hover:bg-primary-50 hover:border-primary-300", "Send Confirmation", false, true)}
            ${sysBtn("ctrlSendReminder",     "border-primary-200 text-primary-700 hover:bg-primary-50 hover:border-primary-300", "Send Reminder",     false, true)}
            ${sysBtn("ctrlDeliveryFailure",  "border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300", "Delivery Failure",  false, true)}
            ${sysBtn("ctrlResolveFailure",   "border-primary-200 text-primary-700 hover:bg-primary-50 hover:border-primary-300", "Resolve Failure",   true,  false)}
          </div>
        </div>

        <!-- Divider -->
        <div class="border-t border-neutral-200"></div>

        <!-- Staff Actions -->
        <div>
          <label class="section-label block mb-2">Staff Actions</label>
          <div class="grid grid-cols-2 gap-2 mt-2">
            ${sysBtn("ctrlCreateAppt",     "border-primary-200 text-primary-700 hover:bg-primary-50 hover:border-primary-300", "Create Appt",  false, false)}
            ${sysBtn("ctrlEditAppt",       "border-amber-200 text-amber-700 hover:bg-amber-50 hover:border-amber-300", "Edit Appt",    false, true)}
            ${sysBtn("ctrlStaffConfirm",   "border-primary-200 text-primary-700 hover:bg-primary-50 hover:border-primary-300", "Confirm Appt", false, true)}
            ${sysBtn("ctrlStaffCancel",    "border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300", "Cancel Appt",  false, true)}
            ${sysBtn("ctrlStaffNoShow",    "border-amber-200 text-amber-700 hover:bg-amber-50 hover:border-amber-300", "No-Show",      false, true)}
            ${sysBtn("ctrlStaffComplete",  "border-primary-200 text-primary-700 hover:bg-primary-50 hover:border-primary-300", "Complete",     false, true)}
          </div>
        </div>


      </div>
    </div>
  `;
}

function refreshControllerContent() {
  const panel = document.getElementById("controller-panel");
  if (panel) {
    panel.innerHTML = buildControllerContent();
    if (typeof lucide !== "undefined") lucide.createIcons();
  }
}

function changeControllerPatient(patientId) {
  controllerPatientId = patientId;
  refreshControllerContent();
}

function changeControllerDemoDate(dateStr) {
  AppState.demoDate = dateStr;
  commitChange();
  showToast(`Demo date set to ${formatDate(dateStr)}`, "info");
}

// ─── Auto-population from Thread Context ────────────────────────────────────────────

function getControllerContextFromThread(threadId) {
  const thread = getThreadById(threadId);
  if (!thread) return null;
  
  const patientId = thread.patientId;
  let appointmentId = null;
  
  // First try to get appointment from the most recent message in the thread
  const messages = getMessagesForThread(threadId);
  if (messages && messages.length > 0) {
    const mostRecentMsg = messages[messages.length - 1];
    if (mostRecentMsg.appointmentId) {
      appointmentId = mostRecentMsg.appointmentId;
    }
  }
  
  // If no appointment in messages, try to get patient's next appointment
  if (!appointmentId) {
    const nextAppt = getNextAppointmentForPatient(patientId);
    if (nextAppt) {
      appointmentId = nextAppt.id;
    }
  }
  
  return { patientId, appointmentId };
}

function autoPopulateControllerFromThread(threadId) {
  const context = getControllerContextFromThread(threadId);
  if (!context) return;

  controllerPatientId = context.patientId;
  controllerThreadActive = true;
  refreshControllerContent();
}

function clearControllerThread() {
  controllerPatientId = null;
  controllerThreadActive = false;
  refreshControllerContent();
}

// ─── Patient Actions ────────────────────────────────────────────────────────────

function ctrlPatientYes() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);
  const thread = getThreadForPatient(controllerPatientId);
  const { isMulti, appts } = getMultiApptContext(controllerPatientId);

  appts.forEach(a => { a.state = "Confirmed"; });

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "inbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY",
      body: "YES",
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "outbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY_ACK",
      body: isMulti
        ? `Thank you, ${patient.firstName}! Both of your appointments on ${formatDate(appt.date)} are confirmed. Reply STOP to opt out.`
        : `Thank you, ${patient.firstName}! Your appointment on ${formatDate(appt.date)} at ${formatTime(appt.time)} is confirmed. Reply STOP to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    thread.unread = false;
  }

  commitChange();
  refreshControllerContent();
  showToast(`${patient.firstName} confirmed ${isMulti ? 'both appointments' : appt.type}`, "success");
}

function ctrlPatientNo() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);
  const thread = getThreadForPatient(controllerPatientId);
  const { isMulti, appts } = getMultiApptContext(controllerPatientId);

  appts.forEach(a => { a.state = "Cancelled"; a.needsReschedule = true; });

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "inbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY",
      body: "NO",
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "outbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY_ACK",
      body: isMulti
        ? `We've received your cancellation for both appointments on ${formatDate(appt.date)}. Please call us at (503) 555-0100 to reschedule. Reply STOP to opt out.`
        : `We've received your cancellation for the ${appt.type} on ${formatDate(appt.date)} at ${formatTime(appt.time)}. Please call us at (503) 555-0100 if you'd like to reschedule. Reply STOP to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    thread.unread = true;
  }

  commitChange();
  refreshControllerContent();
  showToast(`${patient.firstName} cancelled ${isMulti ? 'both appointments' : 'appointment'} → Action Required`, "error");
}

function ctrlPatientNew() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);
  const thread = getThreadForPatient(controllerPatientId);
  const { isMulti, appts } = getMultiApptContext(controllerPatientId);

  appts.forEach(a => { a.state = "Reschedule"; });

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "inbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY",
      body: "NEW",
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "outbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY_ACK",
      body: isMulti
        ? `We've received your request to reschedule both appointments on ${formatDate(appt.date)}. Our team will contact you shortly to find new times. Reply STOP to opt out.`
        : `We've received your request to reschedule your ${appt.type} on ${formatDate(appt.date)} at ${formatTime(appt.time)}. Our team will contact you shortly to find a new time. Reply STOP to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    thread.unread = true;
  }

  commitChange();
  refreshControllerContent();
  showToast(`${patient.firstName} requested reschedule → Action Required`, "warning");
}

function ctrlPatientStop() {
  const patient = getPatientById(controllerPatientId);
  if (!patient) return;
  const thread = getThreadForPatient(controllerPatientId);

  patient.consent.sms = false;
  patient.consent.carrierStop = true;

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: null,
      direction: "inbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY",
      body: "STOP",
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: null,
      direction: "outbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY_ACK",
      body: `You have been opted out of SMS messages from Portland Hearing Center. Reply START to opt back in.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    thread.unread = true;
  }

  commitChange();
  refreshControllerContent();
  showToast(`${patient.firstName} sent STOP → SMS blocked`, "error");
}

function ctrlPatientStart() {
  const patient = getPatientById(controllerPatientId);
  if (!patient) return;
  const thread = getThreadForPatient(controllerPatientId);

  patient.consent.sms = true;
  patient.consent.carrierStop = false;

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: null,
      direction: "inbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY",
      body: "START",
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: null,
      direction: "outbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY_ACK",
      body: `You have been opted back in to SMS messages from Portland Hearing Center. Reply STOP at any time to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    thread.unread = false;
  }

  commitChange();
  refreshControllerContent();
  showToast(`${patient.firstName} sent START → SMS restored`, "success");
}

function ctrlFreeText() {
  const input = document.getElementById("ctrl-freetext");
  if (!input || !input.value.trim()) return;
  const patient = getPatientById(controllerPatientId);
  const thread = getThreadForPatient(controllerPatientId);

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: resolveControllerApptId() || null,
      direction: "inbound",
      channel: "sms",
      messageEvent: "PATIENT_REPLY",
      body: input.value.trim(),
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    thread.unread = true;
  }

  const msg = input.value.trim();
  input.value = "";
  commitChange();
  showToast(`${patient.firstName}: "${msg}"`, "info");
}

// ─── System Events (8.1) ────────────────────────────────────────────────────────

function ctrlSendConfirmation() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);
  const thread = getThreadForPatient(controllerPatientId);

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "outbound",
      channel: "sms",
      messageEvent: "APPOINTMENT_CONFIRMATION",
      body: `Hi ${patient.firstName}, you have an appointment at Portland Hearing Center on ${formatDate(appt.date)} at ${formatTime(appt.time)}. Reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
  }

  commitChange();
  refreshControllerContent();
  showToast(`Confirmation sent to ${patient.firstName} for ${formatDate(appt.date)}`, "success");
}

function ctrlSendReminder() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);
  const thread = getThreadForPatient(controllerPatientId);

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "outbound",
      channel: "sms",
      messageEvent: "APPOINTMENT_REMINDER",
      body: `Reminder: ${patient.firstName}, your ${appt.type} appointment is tomorrow at ${formatTime(appt.time)} at Portland Hearing Center. Reply STOP to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
  }

  commitChange();
  refreshControllerContent();
  showToast(`Reminder sent to ${patient.firstName}`, "success");
}

function ctrlDeliveryFailure() {
  const thread = getThreadForPatient(controllerPatientId);
  if (!thread) { showToast("No thread found for patient.", "warning"); return; }

  const patient = getPatientById(controllerPatientId);

  // Inject a new outbound message that the carrier failed to deliver
  AppState.messages.push({
    id: generateId("m"),
    threadId: thread.id,
    appointmentId: resolveControllerApptId() || null,
    direction: "outbound",
    channel: "sms",
    messageEvent: "APPOINTMENT_REMINDER",
    body: `Hi ${patient.firstName}, this is a reminder about your upcoming appointment at Portland Hearing Center. Please call us at (503) 555-0100 if you have any questions. Reply STOP to opt out.`,
    status: "failed",
    timestamp: new Date().toISOString(),
    staffMember: null
  });
  thread.unread = true;

  commitChange();
  refreshControllerContent();
  showToast(`Carrier returned failure for ${patient.firstName} — message not delivered`, "error");
}

function ctrlResolveFailure() {
  const thread = getThreadForPatient(controllerPatientId);
  if (!thread) { showToast("No thread found for patient.", "warning"); return; }

  const msgs = getMessagesForThread(thread.id);
  const failedMsg = [...msgs].reverse().find(m => m.status === "failed");
  if (!failedMsg) { showToast("No failed message to resolve.", "warning"); return; }

  failedMsg.status = "delivered";
  const patient = getPatientById(controllerPatientId);

  commitChange();
  refreshControllerContent();
  showToast(`Resolved: ${patient.firstName}'s failed message → delivered`, "success");
}

// ─── Staff Actions (8.2) ────────────────────────────────────────────────────────

function ctrlStaffConfirm() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);
  const thread = getThreadForPatient(controllerPatientId);

  appt.state = "Confirmed";

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "outbound",
      channel: "sms",
      messageEvent: "APPOINTMENT_CONFIRMATION",
      body: `${patient.firstName}, your appointment on ${formatDate(appt.date)} has been confirmed by our staff. Reply STOP to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: "Front Desk"
    });
  }

  commitChange();
  refreshControllerContent();
  showToast(`Staff confirmed ${patient.firstName}'s appointment`, "success");
}

function ctrlStaffCancel() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);
  const thread = getThreadForPatient(controllerPatientId);

  appt.state = "Cancelled";

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "outbound",
      channel: "sms",
      messageEvent: "APPOINTMENT_CANCELLED",
      body: `${patient.firstName}, your appointment on ${formatDate(appt.date)} has been cancelled. Please call us to reschedule. Reply STOP to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: "Front Desk"
    });
  }

  commitChange();
  refreshControllerContent();
  showToast(`Staff cancelled ${patient.firstName}'s appointment`, "error");
}

function ctrlStaffNoShow() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);
  const thread = getThreadForPatient(controllerPatientId);

  appt.state = "No-Show";

  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: appt.id,
      direction: "outbound",
      channel: "sms",
      messageEvent: "APPOINTMENT_NO_SHOW",
      body: `Hi ${patient.firstName}, we missed you at your appointment today (${formatDate(appt.date)} at ${formatTime(appt.time)}). Please call us at (503) 555-0100 to reschedule. Reply STOP to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: null
    });
    thread.unread = true;
  }

  commitChange();
  refreshControllerContent();
  showToast(`${patient.firstName} marked as No-Show`, "warning");
}

function ctrlStaffComplete() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);

  appt.state = "Completed";

  commitChange();
  refreshControllerContent();
  showToast(`${patient.firstName}'s appointment marked Completed`, "success");
}

function ctrlCreateAppt() {
  const patient = getPatientById(controllerPatientId);
  if (!patient) return;
  const thread = getThreadForPatient(controllerPatientId);

  // Create new appointment 7 days from demo date
  const demoDate = new Date(AppState.demoDate + "T00:00:00");
  demoDate.setDate(demoDate.getDate() + 7);
  const dateStr = demoDate.toISOString().slice(0, 10);

  const newAppt = {
    id: generateId("a"),
    patientId: patient.id,
    type: "Follow-Up",
    date: dateStr,
    time: "10:00",
    provider: "Dr. Sarah Mitchell",
    state: "Not Confirmed",
    muted: false
  };
  AppState.appointments.push(newAppt);

  // Send APPOINTMENT_CREATED message
  if (thread) {
    AppState.messages.push({
      id: generateId("m"),
      threadId: thread.id,
      appointmentId: newAppt.id,
      direction: "outbound",
      channel: "sms",
      messageEvent: "APPOINTMENT_CREATED",
      body: `Hi ${patient.firstName}, a new Follow-Up appointment has been scheduled for ${formatDate(dateStr)} at 10:00 AM at Portland Hearing Center. Reply STOP to opt out.`,
      status: "delivered",
      timestamp: new Date().toISOString(),
      staffMember: "Front Desk"
    });
  }

  commitChange();
  refreshControllerContent();
  showToast(`Created Follow-Up for ${patient.firstName} on ${formatDate(dateStr)}`, "success");
}

function ctrlEditAppt() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);

  // Push time 30min later as simulated edit
  const [h, m] = appt.time.split(":").map(Number);
  const newMinute = m + 30 >= 60 ? 0 : m + 30;
  const newHour = m + 30 >= 60 ? h + 1 : h;
  appt.time = `${String(newHour).padStart(2, "0")}:${String(newMinute).padStart(2, "0")}`;
  appt.state = "Not Confirmed";

  commitChange();
  refreshControllerContent();
  showToast(`Edited ${patient.firstName}'s appt → now ${formatTime(appt.time)}, reset to Not Confirmed. Notify patient?`, "warning");
}

function ctrlMuteAppt() {
  const appt = getAppointmentById(resolveControllerApptId());
  if (!appt) return;
  const patient = getPatientById(controllerPatientId);

  appt.muted = !appt.muted;

  commitChange();
  refreshControllerContent();
  showToast(`${patient.firstName}'s appt ${appt.muted ? 'muted' : 'unmuted'} — ${appt.muted ? 'excluded from' : 'included in'} At-Risk`, appt.muted ? "info" : "success");
}

function ctrlUpdateConsent() {
  const patient = getPatientById(controllerPatientId);
  if (!patient) return;

  // Cycle: toggle marketing consent as demo
  patient.consent.marketing = !patient.consent.marketing;

  commitChange();
  refreshControllerContent();
  showToast(`${patient.firstName} marketing consent → ${patient.consent.marketing ? 'opted in' : 'opted out'}`, patient.consent.marketing ? "success" : "warning");
}

// ─── Meta Controls ──────────────────────────────────────────────────────────────

function ctrlReset() {
  resetState();
  controllerPatientId = "p1";
  refreshControllerContent();
  router.navigateTo("dashboard");
  showToast("State reset to pristine.", "success");
}

// ─── Init on DOM ready ──────────────────────────────────────────────────────────

window.addEventListener("DOMContentLoaded", initController);
