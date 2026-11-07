// Patient Comms Prototype — Dashboard Screen

// Session-only set of dismissed no-show appointment IDs (not persisted)
const dismissedNoShowIds = new Set();

// Global variable to track current appointment in Appointment Summary modal
let currentAppointmentSummaryId = null;

function navigateToPatientThread(patientId) {
  const thread = getThreadForPatient(patientId);
  if (thread) navigateToThreadWithControllerUpdate(thread.id);
}

function formatPastDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const today = new Date(AppState.demoDate + "T00:00:00");
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  // If it's yesterday, show "Yesterday"
  if (d.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }
  
  // If it's today, show "Today" (shouldn't happen for no-shows, but just in case)
  if (d.toDateString() === today.toDateString()) {
    return "Today";
  }
  
  // For other past dates, show with "Past" indicator
  const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
  const monthDay = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${dayName}, ${monthDay}`;
}

function dismissNoShow(appointmentId) {
  dismissedNoShowIds.add(appointmentId);
  showToast("No-show dismissed.", "info");
  router.rerenderCurrentScreen();
}

function openNoShowModal(appointmentId) {
  const appt = AppState.appointments.find(a => a.id === appointmentId);
  if (!appt) return;

  const patient = getPatientById(appt.patientId);

  const modal = document.createElement("div");
  modal.id = "no-show-modal";
  modal.className = "fixed inset-0 bg-neutral-900/40 backdrop-blur-[2px] flex items-center justify-center z-[200]";
  modal.onclick = function(e) { if (e.target === modal) modal.remove(); };

  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-pop p-6 w-[560px] max-h-[90vh] overflow-auto flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-ink">No Show</h2>
        <button onclick="document.getElementById('no-show-modal').remove()" class="btn-icon -mr-2"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>

      <div class="flex gap-3 bg-primary-50 border border-primary-100 rounded-xl px-4 py-3 text-sm text-primary-900"><i data-lucide="info" class="w-4 h-4 shrink-0 mt-0.5 text-primary-600"></i><div>
        In the full product, clicking this will navigate the user to the <strong>Appointment Summary</strong> popup. The user can reschedule or cancel/delete the appointment by changing its status.
      </div></div>

      <div class="bg-neutral-50 border border-neutral-200 rounded-xl p-4 flex flex-col gap-3">
        <div>
          <div class="text-sm font-semibold text-ink">Reschedule</div>
          <div class="text-xs text-neutral-500 mt-1">Prototype Note: The form below is for prototyping purposes only. In the full product, rescheduling is handled via the Appointment Summary popup.</div>
        </div>
        <div>
          <label class="block text-sm font-medium text-ink mb-1.5">New Date</label>
          <input type="date" id="no-show-reschedule-date" class="input" value="${appt.date}">
        </div>
        <div>
          <label class="block text-sm font-medium text-ink mb-1.5">New Time</label>
          <select id="no-show-reschedule-time" class="input">
            <option value="08:00">8:00 AM</option>
            <option value="08:30">8:30 AM</option>
            <option value="09:00">9:00 AM</option>
            <option value="09:30">9:30 AM</option>
            <option value="10:00">10:00 AM</option>
            <option value="10:30">10:30 AM</option>
            <option value="11:00">11:00 AM</option>
            <option value="11:30">11:30 AM</option>
            <option value="13:00">1:00 PM</option>
            <option value="13:30">1:30 PM</option>
            <option value="14:00">2:00 PM</option>
            <option value="14:30">2:30 PM</option>
            <option value="15:00">3:00 PM</option>
            <option value="15:30">3:30 PM</option>
            <option value="16:00">4:00 PM</option>
            <option value="16:30">4:30 PM</option>
          </select>
        </div>
        <button onclick="confirmNoShowReschedule('${appointmentId}')" class="btn btn-primary w-full">Reschedule</button>
      </div>

      <div class="bg-red-50 border border-red-100 rounded-xl p-4 flex flex-col gap-2">
        <div class="flex items-center gap-2 text-sm font-semibold text-red-800 mb-1"><i data-lucide="triangle-alert" class="w-4 h-4"></i>Destructive Actions</div>
        <div class="text-xs text-red-700 mb-2">Prototype Note: These actions will remove the appointment from the patient record. No message will be sent to the patient.</div>
        <button onclick="cancelNoShowAppointment('${appointmentId}')" class="btn btn-danger w-full">Cancel Appointment</button>
        <button onclick="deleteNoShowAppointment('${appointmentId}')" class="btn w-full bg-red-600 text-white hover:bg-red-700 shadow-sm">Delete Appointment</button>
      </div>

      <div class="flex justify-end">
        <button onclick="document.getElementById('no-show-modal').remove()" class="btn btn-secondary">Close</button>
      </div>
    </div>
  `;

  document.getElementById("no-show-modal")?.remove();
  document.body.appendChild(modal);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function confirmNoShowReschedule(appointmentId) {
  const newDate = document.getElementById("no-show-reschedule-date").value;
  const newTime = document.getElementById("no-show-reschedule-time").value;

  if (!newDate || !newTime) {
    showToast("Please select both date and time.", "error");
    return;
  }

  const appt = AppState.appointments.find(a => a.id === appointmentId);
  if (appt) {
    appt.date = newDate;
    appt.time = newTime;
    appt.state = "Not Confirmed";
    commitChange();
    showToast("Appointment rescheduled successfully.", "success");
  }

  document.getElementById("no-show-modal").remove();
}

function cancelNoShowAppointment(appointmentId) {
  AppState.appointments = AppState.appointments.filter(a => a.id !== appointmentId);
  commitChange();
  showToast("Appointment cancelled.", "success");
  document.getElementById("no-show-modal").remove();
}

function deleteNoShowAppointment(appointmentId) {
  AppState.appointments = AppState.appointments.filter(a => a.id !== appointmentId);
  commitChange();
  showToast("Appointment deleted.", "success");
  document.getElementById("no-show-modal").remove();
}

function openRescheduleModal(appointmentId) {
  const appt = AppState.appointments.find(a => a.id === appointmentId);
  if (!appt) return;
  
  const patient = getPatientById(appt.patientId);
  
  const modal = document.createElement("div");
  modal.id = "reschedule-modal";
  modal.className = "fixed inset-0 bg-neutral-900/40 backdrop-blur-[2px] flex items-center justify-center z-[200]";
  modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
  
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-pop p-6 w-[460px] flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-ink">Reschedule Appointment</h2>
        <button onclick="document.getElementById('reschedule-modal').remove()" class="btn-icon -mr-2"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      
      <div class="flex gap-3 bg-primary-50 border border-primary-100 rounded-xl px-4 py-3 text-sm text-primary-900"><i data-lucide="info" class="w-4 h-4 shrink-0 mt-0.5 text-primary-600"></i><div>
        In the full product, clicking this will navigate the user to the <strong>Appointment Summary</strong> popup. The user can reschedule, cancel or delete the appointment or change the status of the appointment (e.g. No Show, Confirmed, etc)
      </div></div>

      <div class="bg-neutral-50 border border-neutral-200 rounded-xl p-4 flex flex-col gap-3">
        <div>
          <div class="text-sm font-semibold text-ink">Prototype Note</div>
          <div class="text-xs text-neutral-500 mt-1">The form below is for prototyping purposes only. In the full product, rescheduling is handled via the Appointment Summary popup.</div>
        </div>
        <div>
          <label class="block text-sm font-medium text-ink mb-1.5">New Date</label>
          <input type="date" id="reschedule-date" class="input" value="${appt.date}">
        </div>
        <div>
          <label class="block text-sm font-medium text-ink mb-1.5">New Time</label>
          <select id="reschedule-time" class="input">
            <option value="08:00">8:00 AM</option>
            <option value="08:30">8:30 AM</option>
            <option value="09:00">9:00 AM</option>
            <option value="09:30">9:30 AM</option>
            <option value="10:00">10:00 AM</option>
            <option value="10:30">10:30 AM</option>
            <option value="11:00">11:00 AM</option>
            <option value="11:30">11:30 AM</option>
            <option value="13:00">1:00 PM</option>
            <option value="13:30">1:30 PM</option>
            <option value="14:00">2:00 PM</option>
            <option value="14:30">2:30 PM</option>
            <option value="15:00">3:00 PM</option>
            <option value="15:30">3:30 PM</option>
            <option value="16:00">4:00 PM</option>
            <option value="16:30">4:30 PM</option>
          </select>
        </div>
        <button onclick="confirmReschedule('${appointmentId}')" class="btn btn-primary w-full">Reschedule</button>
      </div>

      <div class="flex justify-end">
        <button onclick="document.getElementById('reschedule-modal').remove()" class="btn btn-secondary">Close</button>
      </div>
    </div>
  `;
  
  document.getElementById("reschedule-modal")?.remove();
  document.body.appendChild(modal);
  if (typeof lucide !== "undefined") lucide.createIcons();
}

function confirmReschedule(appointmentId) {
  const newDate = document.getElementById("reschedule-date").value;
  const newTime = document.getElementById("reschedule-time").value;
  
  if (!newDate || !newTime) {
    showToast("Please select both date and time.", "error");
    return;
  }
  
  const appt = AppState.appointments.find(a => a.id === appointmentId);
  if (appt) {
    appt.date = newDate;
    appt.time = newTime;
    appt.state = "Not Confirmed"; // Reset to not confirmed after reschedule
    commitChange();
    showToast("Appointment rescheduled successfully.", "success");
  }
  
  document.getElementById("reschedule-modal").remove();
}

router.registerScreen("dashboard", function (container, params) {
  const unreadCount = getUnreadCount();
  const failedCount = getFailedCount();
  const atRiskAppts = getAtRiskAppointments();
  const rescheduleAppts = getNeedsRescheduleAppointments();
  const noShowAppts = getNoShowAppointments().filter(a => !dismissedNoShowIds.has(a.id));

  const apptTable = (appts, opts) => `
    <table class="w-full">
      <colgroup>${opts.cols.map(w => `<col style="width:${w}">`).join("")}</colgroup>
      <thead>
        <tr class="text-left text-xs font-medium text-neutral-500 border-b border-neutral-200">
          <th class="pb-2 font-medium">${opts.firstCol}</th>
          <th class="pb-2 font-medium">Patient</th>
          <th class="pb-2 font-medium">Type</th>
          <th class="pb-2 font-medium">Provider</th>
          ${opts.actions ? '<th class="pb-2 font-medium text-right">Actions</th>' : ''}
        </tr>
      </thead>
      <tbody class="divide-y divide-neutral-100">
        ${appts.slice(0, 3).map(appt => {
          const patient = getPatientById(appt.patientId);
          const go = `navigateToPatientThread('${appt.patientId}')`;
          return `
            <tr class="group hover:bg-neutral-50 cursor-pointer">
              <td class="py-3 text-sm font-medium text-ink" onclick="${go}">${opts.firstValue(appt)}</td>
              <td class="py-3" onclick="${go}">
                <a onclick="event.stopPropagation(); openPatientSummaryModal('${appt.patientId}')" class="text-sm font-medium text-primary-600 hover:text-primary-700 hover:underline cursor-pointer">${patient.firstName} ${patient.lastName}</a>
              </td>
              <td class="py-3" onclick="${go}">
                <span class="inline-flex px-2 py-0.5 rounded-md text-xs font-medium bg-neutral-100 text-neutral-700 whitespace-nowrap">${appt.type}</span>
              </td>
              <td class="py-3 text-xs text-neutral-500" onclick="${go}">${appt.provider}</td>
              ${opts.actions ? `<td class="py-3 text-right"><div class="flex items-center justify-end gap-0.5">${opts.actions(appt)}</div></td>` : ''}
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;

  const seeAll = (count, filter) => count > 3
    ? `<button onclick="router.navigateTo('inbox', {filter: '${filter}'})" class="btn btn-tertiary btn-sm mt-2 -ml-2">See all (${count}) <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>`
    : '';

  const sectionHead = (icon, tone, title, subtitle, count) => `
    <div class="flex items-center gap-2.5 mb-3">
      <span class="w-7 h-7 rounded-lg flex items-center justify-center ${tone}"><i data-lucide="${icon}" class="w-4 h-4"></i></span>
      <div class="flex-1 min-w-0">
        <div class="text-sm font-semibold text-ink">${title}</div>
        <div class="text-xs text-neutral-500">${subtitle}</div>
      </div>
      <span class="pill pill-neutral">${count}</span>
    </div>
  `;

  const emptyRow = (text) => `<p class="text-sm text-neutral-400 py-2">${text}</p>`;

  container.innerHTML = `
    <div class="max-w-6xl mx-auto">
      <div>
        <h1>Dashboard</h1>
        <p class="text-sm text-neutral-500 mt-1">Get a quick overview of your clinic's communications</p>
      </div>

      <div class="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6 items-start">

        <!-- Communications Widget -->
        <div class="card">
          <div class="flex items-center justify-between px-5 h-14 border-b border-neutral-200">
            <div class="flex items-center gap-2">
              <i data-lucide="messages-square" class="w-[18px] h-[18px] text-primary-600"></i>
              <h2 class="text-base leading-6 font-semibold text-ink">Communications</h2>
            </div>
            <button onclick="router.navigateTo('inbox', {filter: 'all'})" class="btn btn-tertiary btn-sm">Show all <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i></button>
          </div>
          <div class="p-3 flex flex-col gap-2">
            <!-- Unread -->
            <a onclick="router.navigateTo('inbox', {filter: 'unread'})" class="flex items-center gap-3 p-3 rounded-xl border border-neutral-200 hover:border-primary-300 hover:bg-primary-50 cursor-pointer transition-colors">
              <span class="w-10 h-10 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center"><i data-lucide="mail" class="w-5 h-5"></i></span>
              <div class="flex-1">
                <div class="text-sm font-semibold text-ink">Unread messages</div>
                <div class="text-xs text-neutral-500">Patient replies waiting for you</div>
              </div>
              <span class="text-2xl font-semibold text-ink tabular-nums">${unreadCount}</span>
            </a>
            <!-- Failed -->
            <a onclick="router.navigateTo('inbox', {filter: 'failed'})" class="flex items-center gap-3 p-3 rounded-xl border border-neutral-200 hover:border-red-200 hover:bg-red-50 cursor-pointer transition-colors">
              <span class="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center"><i data-lucide="circle-alert" class="w-5 h-5"></i></span>
              <div class="flex-1">
                <div class="text-sm font-semibold text-ink">Failed deliveries</div>
                <div class="text-xs text-neutral-500">Messages that need a resend</div>
              </div>
              <span class="text-2xl font-semibold ${failedCount ? 'text-red-600' : 'text-ink'} tabular-nums">${failedCount}</span>
            </a>
          </div>
          <div class="grid grid-cols-2 gap-2 px-3 py-3 border-t border-neutral-200 bg-neutral-50 rounded-b-xl">
            <button onclick="openBlastModal()" class="btn btn-secondary"><i data-lucide="radio" class="w-4 h-4 text-neutral-500"></i>Clinic Blast</button>
            <button onclick="openNewMessageModal()" class="btn btn-primary"><i data-lucide="square-pen" class="w-4 h-4"></i>New Message</button>
          </div>
        </div>

        <!-- Appointment Widget -->
        <div class="card">
          <div class="flex items-center justify-between px-5 h-14 border-b border-neutral-200">
            <div class="flex items-center gap-2">
              <i data-lucide="calendar" class="w-[18px] h-[18px] text-primary-600"></i>
              <h2 class="text-base leading-6 font-semibold text-ink">Appointments</h2>
            </div>
            <span class="pill pill-success">Today</span>
          </div>
          <div class="px-5 py-5 space-y-6">
            <!-- At-Risk section -->
            <div>
              ${sectionHead("triangle-alert", "bg-amber-100 text-amber-700", "At-risk", "Not confirmed within 24 hours", atRiskAppts.length)}
              ${atRiskAppts.length > 0
                ? apptTable(atRiskAppts, { cols: ["20%", "28%", "26%", "26%"], firstCol: "Time", firstValue: a => formatTime(a.time) }) + seeAll(atRiskAppts.length, 'at-risk')
                : emptyRow("No at-risk appointments today.")}
            </div>

            <!-- Needs Reschedule section -->
            <div class="border-t border-neutral-200 pt-5">
              ${sectionHead("calendar-clock", "bg-red-50 text-red-600", "Needs reschedule", "Patient declined or requested a new time", rescheduleAppts.length)}
              ${rescheduleAppts.length > 0
                ? apptTable(rescheduleAppts, {
                    cols: ["18%", "26%", "22%", "22%", "12%"], firstCol: "Date", firstValue: a => formatDate(a.date),
                    actions: a => `<button onclick="event.stopPropagation(); openApptSummaryModalForAppointment('${a.id}')" class="btn-icon" title="Reschedule appointment"><i data-lucide="calendar" class="w-4 h-4"></i></button>`
                  }) + seeAll(rescheduleAppts.length, 'reschedule')
                : emptyRow("No reschedule requests.")}
            </div>

            <!-- No-Shows section -->
            <div class="border-t border-neutral-200 pt-5">
              ${sectionHead("user-x", "bg-red-50 text-red-600", "No-shows", "Missed appointments to follow up", noShowAppts.length)}
              ${noShowAppts.length > 0
                ? apptTable(noShowAppts, {
                    cols: ["18%", "26%", "22%", "22%", "12%"], firstCol: "Date", firstValue: a => formatPastDate(a.date),
                    actions: a => `
                      <button onclick="event.stopPropagation(); openApptSummaryModalForAppointment('${a.id}')" class="btn-icon" title="Schedule new appointment"><i data-lucide="calendar" class="w-4 h-4"></i></button>
                      <button onclick="event.stopPropagation(); dismissNoShow('${a.id}')" class="btn-icon" title="Dismiss from list"><i data-lucide="eye-off" class="w-4 h-4"></i></button>`
                  }) + seeAll(noShowAppts.length, 'no-show')
                : emptyRow("No no-shows on record.")}
            </div>
          </div>
        </div>

      </div>
    </div>
  `;

  if (typeof lucide !== "undefined") lucide.createIcons();
});

// ─── Appointment Summary Modal ───────────────────────────────────────────────

function openApptSummaryModal() {
  closeApptSummaryModal();

  const appt = (getAtRiskAppointments()[0]) || AppState.appointments[0];
  if (!appt) return;

  currentAppointmentSummaryId = appt.id;

  const patient = getPatientById(appt.patientId);
  if (!patient) return;

  renderAppointmentSummaryModal(appt, patient);
}

function renderAppointmentSummaryModal(appt, patient) {
  const fullName = `${patient.firstName} ${patient.lastName}`;
  const dateLabel = formatDate(appt.date);
  const startTime = formatTime(appt.time);
  const endH = parseInt(appt.time.split(':')[0]) + Math.floor((parseInt(appt.time.split(':')[1]) + appt.length) / 60);
  const endM = (parseInt(appt.time.split(':')[1]) + appt.length) % 60;
  const endTime = formatTime(`${endH.toString().padStart(2,'0')}:${endM.toString().padStart(2,'0')}`);
  const dateTimeLabel = `${dateLabel} ${startTime} \u2013 ${endTime}`;

  const clinicName = 'Portland Hearing Center';

  const backdrop = document.createElement('div');
  backdrop.id = 'asm-backdrop';
  backdrop.className = 'asm-backdrop';
  backdrop.onclick = function(e) { if (e.target === backdrop) closeApptSummaryModal(); };

  backdrop.innerHTML = `
    <div class="asm-modal">

      <!-- App bar -->
      <div class="asm-app-bar">
        <span class="asm-app-bar-title">Appointment Summary</span>
        <div class="asm-app-bar-right">
          <button class="asm-app-bar-btn">
            <i data-lucide="circle-help" class="w-4 h-4 text-neutral-500"></i> Help
          </button>
          <button class="asm-close-btn" onclick="closeApptSummaryModal()">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>
      </div>

      <!-- Transcription banner -->
      <div class="asm-banner">
        <div class="asm-banner-inner">
          <div class="asm-banner-left">
            <span class="asm-banner-link" style="cursor:default;display:inline-flex;align-items:center;gap:6px;"><i data-lucide="sparkles" class="w-4 h-4 shrink-0"></i>Appointment Transcription</span>
            <div class="asm-banner-desc">Navigate to Appointment Outcome in order to start an Appointment Transcription</div>
          </div>
          <div class="asm-banner-right">
            <button class="asm-banner-btn">
              <i data-lucide="history" class="w-3.5 h-3.5"></i>
              View Raw Recording History
            </button>
          </div>
        </div>
      </div>

      <!-- Page body -->
      <div class="asm-page">

        <!-- Patient header -->
        <div class="asm-patient-header">
          <div class="flex items-start gap-4">
            ${UI.avatar(patient.firstName, patient.lastName, "w-14 h-14 text-lg")}
            <div>
            <div class="asm-patient-name">${fullName}</div>
            <div class="asm-patient-meta">
              <span>${patient.phone} (cell)</span>
              <span>Last Purchase: 8 months 2 weeks</span>
            </div>
            <div class="mb-1">${UI.apptStatus(appt.state)}</div>
            </div>
          </div>
          <div class="asm-patient-actions">
            <button class="asm-btn asm-btn--primary" data-asm-toggle="reschedule" onclick="toggleRescheduleDropdown()"><i data-lucide="calendar-clock" class="w-4 h-4"></i>Reschedule</button>
            <button class="asm-btn asm-btn--ghost" data-asm-toggle="cancel" onclick="toggleCancellationDropdown()">Cancel Appt</button>
            <span class="asm-status-label">Status:</span>
            <select class="asm-status-select" style="pointer-events:auto;cursor:pointer;" onchange="apptSummaryUpdateStatus(this.value)">
              ${[
                ['Not Confirmed', 'Not Confirmed'],
                ['Left Message',  'Left Message'],
                ['Confirmed',     'Confirmed'],
                ['No Show',       'No-Show'],
                ['Completed',     'Completed'],
                ['Checked In',    'Checked In'],
                ['Checked Out',   'Checked Out']
              ].map(([label, val]) =>
                `<option value="${val}"${appt.state === val ? ' selected' : ''}>${label}</option>`
              ).join('')}
            </select>
            
            <!-- Reschedule Dropdown -->
            <div id="asm-reschedule-dropdown" class="asm-reschedule-dropdown">
              <div class="asm-reschedule-dropdown-header">Reschedule Appointment</div>
              
              <!-- Blue info box -->
              <div class="bg-primary-50 border border-primary-100 rounded-lg px-3 py-2.5 text-xs leading-relaxed text-primary-900 mx-4 mt-3">
                <strong>Prototype note.</strong> In the full product, clicking the Reschedule button will navigate the user to the Appointments page. For prototyping purposes you can reschedule the appointment using the New Date and New Time fields below.
              </div>
              
              <div class="asm-reschedule-dropdown-body">
                <div class="asm-reschedule-field">
                  <label class="asm-reschedule-label">New Date</label>
                  <input type="date" id="asm-reschedule-date" class="asm-reschedule-input" value="${appt.date}">
                </div>
                <div class="asm-reschedule-field">
                  <label class="asm-reschedule-label">New Time</label>
                  <select id="asm-reschedule-time" class="asm-reschedule-input">
                    <option value="08:00">8:00 AM</option>
                    <option value="08:30">8:30 AM</option>
                    <option value="09:00">9:00 AM</option>
                    <option value="09:30">9:30 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="10:30">10:30 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="11:30">11:30 AM</option>
                    <option value="13:00">1:00 PM</option>
                    <option value="13:30">1:30 PM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="14:30">2:30 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="15:30">3:30 PM</option>
                    <option value="16:00">4:00 PM</option>
                    <option value="16:30">4:30 PM</option>
                  </select>
                </div>
              </div>
              <div class="asm-reschedule-dropdown-footer">
                <button class="asm-reschedule-btn asm-reschedule-btn--ghost" onclick="closeRescheduleDropdown()">Cancel</button>
                <button class="asm-reschedule-btn asm-reschedule-btn--primary" onclick="confirmRescheduleFromDropdown()">Reschedule</button>
              </div>
            </div>
            
            <!-- Cancellation Dropdown -->
            <div id="asm-cancellation-dropdown" class="asm-cancellation-dropdown">
              <div class="asm-cancellation-dropdown-header">Cancellation Reason</div>
              <div class="asm-cancellation-dropdown-body">
                <div class="asm-cancellation-field">
                  <label class="asm-cancellation-label">Reason for Cancellation <span class="text-red-600">*</span></label>
                  <select id="asm-cancellation-reason" class="asm-cancellation-select" required>
                    <option value="">Select a reason...</option>
                    <option value="Family Emergency">Family Emergency</option>
                    <option value="Work Conflict">Work Conflict</option>
                    <option value="Found a Different Provider">Found a Different Provider</option>
                  </select>
                </div>
              </div>
              <div class="asm-cancellation-dropdown-footer">
                <button class="asm-cancellation-btn asm-cancellation-btn--ghost" onclick="closeCancellationDropdown()">Close</button>
                <button id="asm-cancel-appt-btn" class="asm-cancellation-btn asm-cancellation-btn--primary" onclick="confirmCancellationFromDropdown()" disabled>Cancel Appointment</button>
              </div>
            </div>
            
          </div>
        </div>

        <hr class="asm-divider" />

        <!-- Info row -->
        <div class="asm-info-row">
          <div class="asm-info-cell">
            <span class="asm-info-label">Clinic</span>
            <span class="asm-info-value">${clinicName}</span>
          </div>
          <div class="asm-info-cell">
            <span class="asm-info-label">Provider</span>
            <span class="asm-info-value">${appt.provider}</span>
          </div>
          <div class="asm-info-cell">
            <span class="asm-info-label">Date Time</span>
            <span class="asm-info-value">${dateTimeLabel}</span>
          </div>
        </div>

        <a class="asm-edit-link">Edit</a>

        <!-- Form grid -->
        <div class="asm-form-grid">
          <div class="asm-form-field">
            <span class="asm-form-label">Appointment Type</span>
            <span class="asm-form-value">${appt.type}</span>
          </div>
          <div class="asm-form-field">
            <span class="asm-form-label">Length</span>
            <span class="asm-form-value">${appt.length} Min.</span>
          </div>
          <div class="asm-form-field">
            <span class="asm-form-label">Prior Auth. #</span>
            <span class="asm-form-value asm-form-value--muted">&nbsp;</span>
            <span class="asm-form-label" style="margin-top:6px;">Prior Auth. Exp.</span>
            <span class="asm-form-value asm-form-value--muted">&nbsp;</span>
          </div>
          <div class="asm-form-field">
            <span class="asm-form-label">Referral Source</span>
            <span class="asm-form-value">3rd Party</span>
          </div>
          <div class="asm-form-field">
            <span class="asm-form-label">Referral Subcategory</span>
            <span class="asm-form-value">N/A</span>
          </div>
          <div class="asm-form-field">
            <span class="asm-form-label">Referral Physician</span>
            <span class="asm-form-value asm-form-value--muted">&nbsp;</span>
          </div>
          <div class="asm-form-field">
            <span class="asm-form-label">Campaign</span>
            <span class="asm-form-value">N/A</span>
          </div>
          <div class="asm-form-field">
            <span class="asm-form-label">Resource</span>
            <span class="asm-form-value asm-form-value--muted">&nbsp;</span>
          </div>
          <div class="asm-form-field"></div>
          <div class="asm-form-field asm-form-field--full">
            <span class="asm-form-label">Description</span>
            <span class="asm-form-value asm-form-value--muted">&nbsp;</span>
          </div>
          <div class="asm-form-field asm-form-field--full text-xs text-neutral-500 leading-relaxed">
            <span>Created: &nbsp;${appt.provider} ${formatDate(appt.date)}</span>
            <span>Last Edit: &nbsp;${appt.provider} ${formatDate(appt.date)}</span>
          </div>
          <div class="asm-form-field asm-form-field--full">
            <span class="asm-form-label">Send Reminders</span>
            <span class="asm-form-value">Reminders are not enabled for this appointment</span>
          </div>
        </div>

        <!-- Accordion sections -->
        <div class="asm-accordion-list">
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Sycle Telehealth&trade;</span>
              <span class="asm-accordion-action"><button class="btn btn-tertiary btn-sm">Edit</button></span>
            </div>
            <div class="asm-accordion-body">
              <p class="asm-accordion-stub">None</p>
            </div>
          </div>
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Appointment Notes</span>
              <span class="asm-accordion-action"><button class="btn btn-tertiary btn-sm"><i data-lucide="plus" class="w-3.5 h-3.5"></i>Add Note</button></span>
            </div>
            <div class="asm-accordion-body">
              <p class="asm-accordion-stub">No appointment notes.</p>
            </div>
          </div>
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Appointment Companion</span>
              <span class="asm-accordion-action"><button class="btn btn-tertiary btn-sm">Edit</button></span>
            </div>
            <div class="asm-accordion-body">
              <p class="asm-accordion-stub">None</p>
            </div>
          </div>
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Appointment Recurrence</span>
              <span class="asm-accordion-action"><button class="btn btn-tertiary btn-sm">Edit</button></span>
            </div>
            <div class="asm-accordion-body">
              <div class="asm-form-field">
                <span class="asm-form-label">Recurrence</span>
                <span class="asm-form-value">None</span>
              </div>
            </div>
          </div>
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Custom Forms</span>
              <span class="asm-accordion-action"><button class="btn btn-tertiary btn-sm">Select</button></span>
            </div>
            <div class="asm-accordion-body">
              <p class="asm-accordion-stub">Select a Custom Form</p>
            </div>
          </div>
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Close Rate</span>
              <span class="asm-accordion-action"><button class="btn btn-tertiary btn-sm">Edit</button></span>
            </div>
            <div class="asm-accordion-body">
              <div class="asm-close-rate-checks">
                <div class="asm-check-item"><i data-lucide="circle-check" class="asm-checkmark w-4 h-4"></i> Sales Opportunity</div>
                <div class="asm-check-item"><i data-lucide="circle-check" class="asm-checkmark w-4 h-4"></i> Medical Referral</div>
              </div>
            </div>
          </div>
        </div>

      </div><!-- /asm-page -->

      <!-- Footer -->
      <div class="asm-footer">
        <div class="asm-footer-buttons">
          <button class="asm-footer-btn asm-footer-btn--primary">Enter Outcome</button>
          <button class="asm-footer-btn asm-footer-btn--ghost"><i data-lucide="printer" class="w-4 h-4 mr-1.5 text-neutral-500"></i>Print Summary</button>
        </div>
        <div class="asm-footer-links">
          <a class="asm-footer-link">NOAH</a>
          <a class="asm-footer-link">Delete Appt</a>
          <a class="asm-footer-link">Print Intake</a>
        </div>
      </div>

    </div><!-- /asm-modal -->
  `;

  document.body.appendChild(backdrop);
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeApptSummaryModal() {
  const el = document.getElementById('asm-backdrop');
  if (el) el.remove();
  currentAppointmentSummaryId = null;
}

function openApptSummaryModalForAppointment(appointmentId) {
  closeApptSummaryModal();
  
  const appt = AppState.appointments.find(a => a.id === appointmentId);
  if (!appt) return;
  
  currentAppointmentSummaryId = appointmentId;
  
  const patient = getPatientById(appt.patientId);
  if (!patient) return;
  
  // Reuse the existing modal generation logic but with specific appointment
  renderAppointmentSummaryModal(appt, patient);
}

function openRescheduleModalFromSummary() {
  if (!currentAppointmentSummaryId) {
    showToast("No appointment selected for rescheduling.", "error");
    return;
  }
  
  const appointmentId = currentAppointmentSummaryId;
  closeApptSummaryModal();
  openRescheduleModal(appointmentId);
}

// ─── Reschedule Dropdown Functions ─────────────────────────────────────────────

function toggleRescheduleDropdown() {
  const dropdown = document.getElementById('asm-reschedule-dropdown');
  if (!dropdown) return;
  
  if (dropdown.classList.contains('open')) {
    closeRescheduleDropdown();
  } else {
    openRescheduleDropdown();
  }
}

function openRescheduleDropdown() {
  const dropdown = document.getElementById('asm-reschedule-dropdown');
  if (!dropdown) return;
  
  // Set current time as default if not already set
  const timeSelect = document.getElementById('asm-reschedule-time');
  if (timeSelect && !timeSelect.value) {
    const appt = AppState.appointments.find(a => a.id === currentAppointmentSummaryId);
    if (appt) {
      timeSelect.value = appt.time;
    }
  }
  
  dropdown.classList.add('open');
  
  // Add click outside listener
  setTimeout(() => {
    document.addEventListener('click', handleRescheduleDropdownOutsideClick);
  }, 100);
}

function closeRescheduleDropdown() {
  const dropdown = document.getElementById('asm-reschedule-dropdown');
  if (!dropdown) return;
  
  dropdown.classList.remove('open');
  
  // Remove click outside listener
  document.removeEventListener('click', handleRescheduleDropdownOutsideClick);
}

function handleRescheduleDropdownOutsideClick(event) {
  const dropdown = document.getElementById('asm-reschedule-dropdown');
  if (!dropdown) return;
  
  // Check if click is outside dropdown and not on the reschedule button
  const isClickInsideDropdown = dropdown.contains(event.target);
  const isClickOnRescheduleButton = !!event.target.closest('[data-asm-toggle="reschedule"]');
  
  if (!isClickInsideDropdown && !isClickOnRescheduleButton) {
    closeRescheduleDropdown();
  }
}

function confirmRescheduleFromDropdown() {
  if (!currentAppointmentSummaryId) {
    showToast("No appointment selected for rescheduling.", "error");
    return;
  }
  
  const newDate = document.getElementById('asm-reschedule-date').value;
  const newTime = document.getElementById('asm-reschedule-time').value;
  
  if (!newDate || !newTime) {
    showToast("Please select both date and time.", "error");
    return;
  }
  
  const appt = AppState.appointments.find(a => a.id === currentAppointmentSummaryId);
  if (appt) {
    appt.date = newDate;
    appt.time = newTime;
    appt.state = "Not Confirmed"; // Reset to not confirmed after reschedule
    commitChange();
    showToast("Appointment rescheduled successfully.", "success");
    
    // Close dropdown only (modal stays open)
    closeRescheduleDropdown();
  }
}

function cancelAppointmentFromSummary() {
  if (!currentAppointmentSummaryId) {
    showToast("No appointment selected for cancellation.", "error");
    return;
  }
  
  // Remove the appointment from the appointments array
  AppState.appointments = AppState.appointments.filter(a => a.id !== currentAppointmentSummaryId);
  commitChange();
  
  showToast("Appointment cancelled.", "success");
  
  // Close the Appointment Summary modal
  closeApptSummaryModal();
}

// ─── Cancellation Dropdown Functions ─────────────────────────────────────────────

function handleCancellationReasonChange() {
  const reasonSelect = document.getElementById('asm-cancellation-reason');
  const cancelBtn = document.getElementById('asm-cancel-appt-btn');
  
  if (reasonSelect && cancelBtn) {
    cancelBtn.disabled = !reasonSelect.value;
  }
}

function toggleCancellationDropdown() {
  const dropdown = document.getElementById('asm-cancellation-dropdown');
  if (!dropdown) return;
  
  if (dropdown.classList.contains('open')) {
    closeCancellationDropdown();
  } else {
    openCancellationDropdown();
  }
}

function openCancellationDropdown() {
  const dropdown = document.getElementById('asm-cancellation-dropdown');
  if (!dropdown) return;
  
  // Reset the form
  const reasonSelect = document.getElementById('asm-cancellation-reason');
  const cancelBtn = document.getElementById('asm-cancel-appt-btn');
  
  if (reasonSelect) {
    reasonSelect.value = '';
  }
  
  if (cancelBtn) {
    cancelBtn.disabled = true;
  }
  
  // Add change listener to enable/disable button
  if (reasonSelect && cancelBtn) {
    reasonSelect.addEventListener('change', handleCancellationReasonChange);
  }
  
  dropdown.classList.add('open');
  
  // Add click outside listener
  setTimeout(() => {
    document.addEventListener('click', handleCancellationDropdownOutsideClick);
  }, 100);
}

function closeCancellationDropdown() {
  const dropdown = document.getElementById('asm-cancellation-dropdown');
  if (!dropdown) return;
  
  dropdown.classList.remove('open');
  
  // Remove event listeners
  const reasonSelect = document.getElementById('asm-cancellation-reason');
  if (reasonSelect) {
    reasonSelect.removeEventListener('change', handleCancellationReasonChange);
  }
  document.removeEventListener('click', handleCancellationDropdownOutsideClick);
}

function handleCancellationDropdownOutsideClick(event) {
  const dropdown = document.getElementById('asm-cancellation-dropdown');
  if (!dropdown) return;
  
  // Check if click is outside dropdown and not on the cancel appt button
  const isClickInsideDropdown = dropdown.contains(event.target);
  const isClickOnCancelButton = !!event.target.closest('[data-asm-toggle="cancel"]');
  
  if (!isClickInsideDropdown && !isClickOnCancelButton) {
    closeCancellationDropdown();
  }
}

function confirmCancellationFromDropdown() {
  if (!currentAppointmentSummaryId) {
    showToast("No appointment selected for cancellation.", "error");
    return;
  }
  
  const reasonSelect = document.getElementById('asm-cancellation-reason');
  const selectedReason = reasonSelect ? reasonSelect.value : '';
  
  if (!selectedReason) {
    showToast("Please select a cancellation reason.", "error");
    return;
  }
  
  // Remove the appointment from the appointments array
  AppState.appointments = AppState.appointments.filter(a => a.id !== currentAppointmentSummaryId);
  commitChange();
  
  showToast("Appointment cancelled.", "success");
  
  // Close dropdown only (modal stays open)
  closeCancellationDropdown();
}

// ─── Message Sending Helper ─────────────────────────────────────────────────────

function sendAppointmentMessage(appointmentId, messageEvent) {
  const appt = AppState.appointments.find(a => a.id === appointmentId);
  if (!appt) return;
  
  const patient = getPatientById(appt.patientId);
  if (!patient) return;
  
  // Check appointment consent
  if (!patient.consent.appointment) return;
  
  // Get or create thread for patient
  let thread = getThreadForPatient(patient.id);
  if (!thread) {
    thread = {
      id: generateId("t"),
      patientId: patient.id,
      unread: false,
      starred: false,
      archived: false
    };
    AppState.threads.push(thread);
  }
  
  // Determine which channels to send to
  const canSendSms = patient.consent.sms && !patient.consent.carrierStop;
  const canSendEmail = patient.consent.email;
  
  if (!canSendSms && !canSendEmail) return;
  
  // Helper to substitute template variables
  function substituteVariables(text) {
    return text
      .replace(/\[PATIENT_FIRST_NAME\]/g, patient.firstName)
      .replace(/\[APPOINTMENT_TYPE\]/g, appt.type)
      .replace(/\[CLINIC_NAME\]/g, "Portland Hearing Center")
      .replace(/\[APPOINTMENT_DATE\]/g, formatDate(appt.date))
      .replace(/\[APPOINTMENT_TIME\]/g, formatTime(appt.time))
      .replace(/\[PROVIDER_NAME\]/g, appt.provider)
      .replace(/\[CLINIC_PHONE\]/g, "(503) 555-0100");
  }
  
  // Send SMS if opted in
  if (canSendSms) {
    const smsTemplate = AppState.templates.find(t => t.messageEvent === messageEvent && t.channel === "sms");
    if (smsTemplate) {
      const body = substituteVariables(smsTemplate.bodyText) + " " + smsTemplate.lockedFooter;
      const msg = {
        id: generateId("m"),
        threadId: thread.id,
        appointmentId: appt.id,
        direction: "outbound",
        channel: "sms",
        messageEvent: messageEvent,
        body: body,
        status: "delivered",
        timestamp: new Date().toISOString(),
        staffMember: "Staff User"
      };
      AppState.messages.push(msg);
    }
  }
  
  // Send email if opted in
  if (canSendEmail) {
    const emailTemplate = AppState.templates.find(t => t.messageEvent === messageEvent && t.channel === "email");
    if (emailTemplate) {
      const body = substituteVariables(emailTemplate.bodyText);
      const msg = {
        id: generateId("m"),
        threadId: thread.id,
        appointmentId: appt.id,
        direction: "outbound",
        channel: "email",
        messageEvent: messageEvent,
        body: body,
        status: "delivered",
        timestamp: new Date().toISOString(),
        staffMember: "Staff User"
      };
      AppState.messages.push(msg);
    }
  }
}

// ─── Status Update Handler ──────────────────────────────────────────────────────

function apptSummaryUpdateStatus(newState) {
  let appt;
  if (currentAppointmentSummaryId) {
    appt = AppState.appointments.find(a => a.id === currentAppointmentSummaryId);
  } else {
    appt = (getAtRiskAppointments()[0]) || AppState.appointments[0];
  }
  if (!appt) return;
  
  // Handle "Not Confirmed" as no-op
  if (newState === "Not Confirmed") {
    return;
  }
  
  // Update state
  appt.state = newState;
  
  // Send messages for specific statuses
  if (newState === "Confirmed") {
    sendAppointmentMessage(appt.id, "APPOINTMENT_CONFIRMATION");
    commitChange();
    showToast("Appointment confirmed and message sent to patient.", "success");
  } else if (newState === "Completed") {
    sendAppointmentMessage(appt.id, "APPOINTMENT_COMPLETED");
    commitChange();
    showToast("Appointment marked complete and thank-you message sent.", "success");
  } else {
    commitChange();
    const labels = { 'No-Show': 'No Show' };
    const display = labels[newState] || newState;
    showToast(`Appointment status updated to "${display}".`, 'success');
  }
}
