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
  modal.className = "fixed inset-0 bg-black/40 flex items-center justify-center z-[200]";
  modal.onclick = function(e) { if (e.target === modal) modal.remove(); };

  modal.innerHTML = `
    <div class="bg-white rounded-xl shadow-xl p-6 w-[650px] flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <h2 class="text-base font-semibold text-neutral-800">No Show</h2>
        <button onclick="document.getElementById('no-show-modal').remove()" class="text-neutral-400 hover:text-neutral-600"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>

      <div class="bg-primary-50 border border-primary-200 rounded-lg px-4 py-3 text-sm text-primary-800">
        In the full product, clicking this will navigate the user to the <strong>Appointment Summary</strong> popup. The user can reschedule or cancel/delete the appointment by changing its status.
      </div>

      <div class="bg-neutral-50 border border-neutral-200 rounded-lg p-4 flex flex-col gap-3">
        <div>
          <div class="text-sm font-semibold text-neutral-700">Reschedule</div>
          <div class="text-xs text-neutral-500 mt-1">Prototype Note: The form below is for prototyping purposes only. In the full product, rescheduling is handled via the Appointment Summary popup.</div>
        </div>
        <div>
          <label class="block text-xs font-medium text-neutral-700 mb-1">New Date</label>
          <input type="date" id="no-show-reschedule-date" class="w-full px-3 py-2 border border-neutral-200 rounded text-sm focus:outline-none focus:border-primary-500 bg-white" value="${appt.date}">
        </div>
        <div>
          <label class="block text-xs font-medium text-neutral-700 mb-1">New Time</label>
          <select id="no-show-reschedule-time" class="w-full px-3 py-2 border border-neutral-200 rounded text-sm focus:outline-none focus:border-primary-500 bg-white">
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
        <button onclick="confirmNoShowReschedule('${appointmentId}')" class="w-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded px-4 py-2">Reschedule</button>
      </div>

      <div class="bg-red-50 border border-red-200 rounded-lg p-4 flex flex-col gap-2">
        <div class="text-sm font-semibold text-red-800 mb-1">Destructive Actions</div>
        <div class="text-xs text-red-600 mb-2">Prototype Note: These actions will remove the appointment from the patient record. No message will be sent to the patient.</div>
        <button onclick="cancelNoShowAppointment('${appointmentId}')" class="w-full bg-white border border-red-300 hover:bg-red-50 text-red-700 text-sm font-medium rounded px-4 py-2">Cancel Appointment</button>
        <button onclick="deleteNoShowAppointment('${appointmentId}')" class="w-full bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded px-4 py-2">Delete Appointment</button>
      </div>

      <div class="flex justify-end">
        <button onclick="document.getElementById('no-show-modal').remove()" class="px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100 rounded">Close</button>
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
  modal.className = "fixed inset-0 bg-black/40 flex items-center justify-center z-[200]";
  modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
  
  modal.innerHTML = `
    <div class="bg-white rounded-xl shadow-xl p-6 w-[450px] flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <h2 class="text-base font-semibold text-neutral-800">Reschedule Appointment</h2>
        <button onclick="document.getElementById('reschedule-modal').remove()" class="text-neutral-400 hover:text-neutral-600 text-xl">✕</button>
      </div>
      
      <div class="bg-primary-50 border border-primary-200 rounded-lg px-4 py-3 text-sm text-primary-800">
        In the full product, clicking this will navigate the user to the <strong>Appointment Summary</strong> popup. The user can reschedule, cancel or delete the appointment or change the status of the appointment (e.g. No Show, Confirmed, etc)
      </div>

      <div class="bg-neutral-50 border border-neutral-200 rounded-lg p-4 flex flex-col gap-3">
        <div>
          <div class="text-sm font-semibold text-neutral-700">Prototype Note</div>
          <div class="text-xs text-neutral-500 mt-1">The form below is for prototyping purposes only. In the full product, rescheduling is handled via the Appointment Summary popup.</div>
        </div>
        <div>
          <label class="block text-xs font-medium text-neutral-700 mb-1">New Date</label>
          <input type="date" id="reschedule-date" class="w-full px-3 py-2 border border-neutral-200 rounded text-sm focus:outline-none focus:border-primary-500 bg-white" value="${appt.date}">
        </div>
        <div>
          <label class="block text-xs font-medium text-neutral-700 mb-1">New Time</label>
          <select id="reschedule-time" class="w-full px-3 py-2 border border-neutral-200 rounded text-sm focus:outline-none focus:border-primary-500 bg-white">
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
        <button onclick="confirmReschedule('${appointmentId}')" class="w-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded px-4 py-2">Reschedule</button>
      </div>

      <div class="flex justify-end">
        <button onclick="document.getElementById('reschedule-modal').remove()" class="px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100 rounded">Close</button>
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

  container.innerHTML = `
    <div class="max-w-6xl mx-auto">
      <div>
        <h1 class="text-2xl font-bold text-neutral-900">Dashboard</h1>
        <p class="text-sm text-neutral-500 mt-1">Get a quick overview of your clinic's communications</p>
      </div>

      <div class="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        <!-- Communications Widget -->
        <div class="bg-white border border-neutral-200 rounded-lg shadow-sm">
          <div class="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
            <div class="flex items-center gap-2">
              <i data-lucide="mail" class="w-5 h-5 text-primary-600"></i>
              <h2 class="text-lg font-semibold text-neutral-900">Communications</h2>
            </div>
            <div class="flex items-center gap-3">
              <div class="flex items-center gap-0.5">
                <button onclick="openBlastModal()" class="p-1.5 rounded hover:bg-neutral-100" title="Clinic Blast">
                  <i data-lucide="radio" class="w-4 h-4 text-neutral-500"></i>
                </button>
                <button onclick="openNewMessageModal()" class="p-1.5 rounded hover:bg-neutral-100" title="New Message">
                  <i data-lucide="square-pen" class="w-4 h-4 text-neutral-500"></i>
                </button>
              </div>
              <a onclick="router.navigateTo('inbox', {filter: 'all'})" class="text-sm text-primary-700 hover:underline cursor-pointer">Show all →</a>
            </div>
          </div>
          <div class="divide-y divide-neutral-100">
            <!-- Unread -->
            <a onclick="router.navigateTo('inbox', {filter: 'unread'})" class="flex items-center justify-between px-6 py-4 hover:bg-neutral-50 cursor-pointer">
              <div class="flex items-center gap-3">
                <span class="w-2 h-2 rounded-full bg-primary-500"></span>
                <span class="text-sm text-neutral-700">Unread Messages</span>
              </div>
              <span class="text-xs font-bold rounded-full px-2.5 py-0.5 text-white bg-primary-500">${unreadCount}</span>
            </a>
            <!-- Failed -->
            <a onclick="router.navigateTo('inbox', {filter: 'failed'})" class="flex items-center justify-between px-6 py-4 hover:bg-neutral-50 cursor-pointer">
              <div class="flex items-center gap-3">
                <span class="w-2 h-2 rounded-full bg-red-500"></span>
                <span class="text-sm text-neutral-700">Failed Deliveries</span>
              </div>
              <span class="text-xs font-bold rounded-full px-2.5 py-0.5 text-white bg-red-500">${failedCount}</span>
            </a>
          </div>
        </div>

        <!-- Appointment Widget -->
        <div class="bg-white border border-neutral-200 rounded-lg shadow-sm">
          <div class="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
            <div class="flex items-center gap-2">
              <i data-lucide="calendar" class="w-5 h-5 text-primary-600"></i>
              <h2 class="text-lg font-semibold text-neutral-900">Appointments</h2>
            </div>
            <span class="bg-primary-100 text-primary-700 text-xs font-medium px-2.5 py-0.5 rounded-full">Today</span>
          </div>
          <div class="px-6 py-4 space-y-5">
            <!-- At-Risk section -->
            <div>
              <p class="text-xs font-medium uppercase tracking-wider text-neutral-500 mb-3">At-Risk (Not Confirmed within 24hrs)</p>
              ${atRiskAppts.length > 0 ? `
                <table class="w-full">
                  <colgroup><col style="width:20%"><col style="width:28%"><col style="width:24%"><col style="width:28%"></colgroup>
                  <thead>
                    <tr class="text-left text-xs font-medium uppercase tracking-wider text-neutral-500">
                      <th class="pb-2">Time</th>
                      <th class="pb-2">Patient</th>
                      <th class="pb-2">Type</th>
                      <th class="pb-2">Provider</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-neutral-100">
                    ${atRiskAppts.slice(0, 3).map(appt => {
                      const patient = getPatientById(appt.patientId);
                      return `
                        <tr class="hover:bg-neutral-50 cursor-pointer" onclick="navigateToPatientThread('${appt.patientId}')">
                          <td class="py-2.5 text-sm text-neutral-700">${formatTime(appt.time)}</td>
                          <td class="py-2.5">
                            <a onclick="event.stopPropagation(); openPatientSummaryModal('${appt.patientId}')" class="text-sm text-primary-700 hover:underline cursor-pointer font-medium">${patient.firstName} ${patient.lastName}</a>
                          </td>
                          <td class="py-2.5">
                            <span class="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full">${appt.type}</span>
                          </td>
                          <td class="py-2.5 text-xs text-neutral-500">${appt.provider}</td>
                        </tr>
                      `;
                    }).join("")}
                  </tbody>
                </table>
                ${atRiskAppts.length > 3 ? `<a onclick="router.navigateTo('inbox', {filter: 'at-risk'})" class="text-sm text-primary-700 hover:underline cursor-pointer mt-2 inline-block">See all (${atRiskAppts.length}) →</a>` : ''}
              ` : `
                <p class="text-sm text-neutral-400">No at-risk appointments today.</p>
              `}
            </div>

            <!-- Needs Reschedule section -->
            <div class="border-t border-neutral-100 pt-4">
              <p class="text-xs font-medium uppercase tracking-wider text-red-500 mb-3">Needs Reschedule (Patient Declined or Requested New Time)</p>
              ${rescheduleAppts.length > 0 ? `
                <table class="w-full">
                  <colgroup><col style="width:18%"><col style="width:26%"><col style="width:22%"><col style="width:22%"><col style="width:12%"></colgroup>
                  <thead>
                    <tr class="text-left text-xs font-medium uppercase tracking-wider text-neutral-500">
                      <th class="pb-2">Date</th>
                      <th class="pb-2">Patient</th>
                      <th class="pb-2">Type</th>
                      <th class="pb-2">Provider</th>
                      <th class="pb-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-neutral-100">
                    ${rescheduleAppts.slice(0, 3).map(appt => {
                      const patient = getPatientById(appt.patientId);
                      return `
                        <tr class="hover:bg-red-50">
                          <td class="py-2.5 text-sm text-neutral-700" onclick="navigateToPatientThread('${appt.patientId}')">${formatDate(appt.date)}</td>
                          <td class="py-2.5" onclick="navigateToPatientThread('${appt.patientId}')">
                            <a onclick="event.stopPropagation(); openPatientSummaryModal('${appt.patientId}')" class="text-sm text-primary-700 hover:underline cursor-pointer font-medium">${patient.firstName} ${patient.lastName}</a>
                          </td>
                          <td class="py-2.5" onclick="navigateToPatientThread('${appt.patientId}')">
                            <span class="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded-full">${appt.type}</span>
                          </td>
                          <td class="py-2.5 text-xs text-neutral-500" onclick="navigateToPatientThread('${appt.patientId}')">${appt.provider}</td>
                          <td class="py-2.5 text-right">
                            <button onclick="openApptSummaryModalForAppointment('${appt.id}')" class="p-1.5 rounded hover:bg-neutral-100" title="Reschedule appointment">
                              <i data-lucide="calendar" class="w-4 h-4 text-neutral-500"></i>
                            </button>
                          </td>
                        </tr>
                      `;
                    }).join("")}
                  </tbody>
                </table>
                ${rescheduleAppts.length > 3 ? `<a onclick="router.navigateTo('inbox', {filter: 'reschedule'})" class="text-sm text-primary-700 hover:underline cursor-pointer mt-2 inline-block">See all (${rescheduleAppts.length}) →</a>` : ''}
              ` : `
                <p class="text-sm text-neutral-400">No reschedule requests.</p>
              `}
            </div>

            <!-- No-Shows section -->
            <div class="border-t border-neutral-100 pt-4">
              <p class="text-xs font-medium uppercase tracking-wider text-amber-600 mb-3">No-Shows</p>
              ${noShowAppts.length > 0 ? `
                <table class="w-full">
                  <colgroup><col style="width:18%"><col style="width:26%"><col style="width:22%"><col style="width:22%"><col style="width:12%"></colgroup>
                  <thead>
                    <tr class="text-left text-xs font-medium uppercase tracking-wider text-neutral-500">
                      <th class="pb-2">Date</th>
                      <th class="pb-2">Patient</th>
                      <th class="pb-2">Type</th>
                      <th class="pb-2">Provider</th>
                      <th class="pb-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-neutral-100">
                    ${noShowAppts.slice(0, 3).map(appt => {
                      const patient = getPatientById(appt.patientId);
                      return `
                        <tr class="hover:bg-amber-50">
                          <td class="py-2.5 text-sm text-neutral-700" onclick="navigateToPatientThread('${appt.patientId}')">${formatPastDate(appt.date)}</td>
                          <td class="py-2.5" onclick="navigateToPatientThread('${appt.patientId}')">
                            <a onclick="event.stopPropagation(); openPatientSummaryModal('${appt.patientId}')" class="text-sm text-primary-700 hover:underline cursor-pointer font-medium">${patient.firstName} ${patient.lastName}</a>
                          </td>
                          <td class="py-2.5" onclick="navigateToPatientThread('${appt.patientId}')">
                            <span class="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full">${appt.type}</span>
                          </td>
                          <td class="py-2.5 text-xs text-neutral-500" onclick="navigateToPatientThread('${appt.patientId}')">${appt.provider}</td>
                          <td class="py-2.5 text-right">
                            <div class="flex items-center justify-end gap-0.5">
                              <button onclick="event.stopPropagation(); openApptSummaryModalForAppointment('${appt.id}')" class="p-1.5 rounded hover:bg-neutral-100" title="Schedule new appointment">
                                <i data-lucide="calendar" class="w-4 h-4 text-neutral-500"></i>
                              </button>
                              <button onclick="event.stopPropagation(); dismissNoShow('${appt.id}')" class="p-1.5 rounded hover:bg-neutral-100" title="Dismiss from list">
                                <i data-lucide="eye-off" class="w-4 h-4 text-neutral-500"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      `;
                    }).join("")}
                  </tbody>
                </table>
                ${noShowAppts.length > 3 ? `<a onclick="router.navigateTo('inbox', {filter: 'no-show'})" class="text-sm text-primary-700 hover:underline cursor-pointer mt-2 inline-block">See all (${noShowAppts.length}) →</a>` : ''}
              ` : `
                <p class="text-sm text-neutral-400">No no-shows on record.</p>
              `}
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
            <span class="asm-help-badge">?</span> Help
          </button>
          <button class="asm-close-btn" onclick="closeApptSummaryModal()">
            <i data-lucide="x" style="width:20px;height:20px;"></i>
          </button>
        </div>
      </div>

      <!-- Transcription banner -->
      <div class="asm-banner">
        <div class="asm-banner-inner">
          <div class="asm-banner-left">
            <span class="asm-banner-link" style="cursor:default;display:inline-flex;align-items:center;gap:6px;"><i data-lucide="sparkles" style="width:14px;height:14px;flex-shrink:0;"></i>Appointment Transcription</span>
            <div class="asm-banner-desc">Navigate to Appointment Outcome in order to start an Appointment Transcription</div>
          </div>
          <div class="asm-banner-right">
            <button class="asm-banner-btn">
              <i data-lucide="clock" style="width:13px;height:13px;"></i>
              View Raw Recording History
            </button>
          </div>
        </div>
      </div>

      <!-- Page body -->
      <div class="asm-page">

        <!-- Patient header -->
        <div class="asm-patient-header">
          <div>
            <div class="asm-patient-name">${fullName}</div>
            <div class="asm-patient-meta">
              <span>${patient.phone} (cell)</span>
              <span>Last Purchase: 8 months 2 weeks</span>
            </div>
          </div>
          <div class="asm-patient-actions">
            <button class="asm-btn asm-btn--primary" onclick="toggleRescheduleDropdown()">Reschedule</button>
            <button class="asm-btn asm-btn--primary" onclick="toggleCancellationDropdown()">Cancel Appt</button>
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
              <div class="bg-primary-50 border border-primary-200 rounded-lg px-4 py-3 text-sm text-primary-800 mx-4 mt-3">
                <strong>Prototype Note</strong>   In the full product, clicking the Reschedule button will navigate the user to the Appointments page. For prototyping purposes you can reschedule the appointment using the New Date and New Time fields below.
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
                  <label class="asm-cancellation-label">Reason for Cancellation <span style="color: #dc2626;">*</span></label>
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
          <div class="asm-form-field asm-form-field--full" style="font-size:12px;color:#555;line-height:1.7;">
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
              <span class="asm-accordion-action">Edit</span>
            </div>
            <div class="asm-accordion-body">
              <p class="asm-accordion-stub">None</p>
            </div>
          </div>
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Appointment Notes</span>
              <span class="asm-accordion-action">Add Note</span>
            </div>
            <div class="asm-accordion-body">
              <p class="asm-accordion-stub">No appointment notes.</p>
            </div>
          </div>
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Appointment Companion</span>
              <span class="asm-accordion-action">Edit</span>
            </div>
            <div class="asm-accordion-body">
              <p class="asm-accordion-stub">None</p>
            </div>
          </div>
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Appointment Recurrence</span>
              <span class="asm-accordion-action">Edit</span>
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
              <span class="asm-accordion-action">Select</span>
            </div>
            <div class="asm-accordion-body">
              <p class="asm-accordion-stub">Select a Custom Form</p>
            </div>
          </div>
          <div class="asm-accordion-item">
            <div class="asm-accordion-header">
              <span class="asm-accordion-title">Close Rate</span>
              <span class="asm-accordion-action">Edit</span>
            </div>
            <div class="asm-accordion-body">
              <div class="asm-close-rate-checks">
                <div class="asm-check-item"><span class="asm-checkmark">&#10003;</span> Sales Opportunity</div>
                <div class="asm-check-item"><span class="asm-checkmark">&#10003;</span> Medical Referral</div>
              </div>
            </div>
          </div>
        </div>

      </div><!-- /asm-page -->

      <!-- Footer -->
      <div class="asm-footer">
        <div class="asm-footer-buttons">
          <button class="asm-footer-btn asm-footer-btn--primary">Enter Outcome</button>
          <button class="asm-footer-btn asm-footer-btn--ghost">Print Summary</button>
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
  const isClickOnRescheduleButton = event.target.classList.contains('asm-btn--primary') && 
                                   event.target.textContent.includes('Reschedule');
  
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
  const isClickOnCancelButton = event.target.classList.contains('asm-btn--primary') && 
                               event.target.textContent.includes('Cancel Appt');
  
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
