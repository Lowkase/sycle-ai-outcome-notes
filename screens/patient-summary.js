// Patient Comms Prototype — Patient Summary Modal (recapv1 PRO Design)

// ─── Route fallback: redirect to modal ──────────────────────────────────────────

router.registerScreen("patient", function (container, params) {
  if (params.patientId) {
    openPatientSummaryModal(params.patientId);
    history.replaceState(null, "", location.href.replace(/#.*/, "") + "#dashboard");
    router.navigateTo("dashboard");
  } else {
    container.innerHTML = '<div class="p-6 text-neutral-400">Patient not found.</div>';
  }
});

// ─── Modal state ────────────────────────────────────────────────────────────────

let currentPatientSummaryTab = "full-details";

// ─── Modal open / close ─────────────────────────────────────────────────────────

function openPatientSummaryModal(patientId) {
  closePatientSummaryModal();
  currentPatientSummaryTab = "full-details";

  const patient = getPatientById(patientId);
  if (!patient) return;

  const thread = getThreadForPatient(patient.id);
  const messages = thread ? getMessagesForThread(thread.id) : [];
  const allAppts = getAppointmentsForPatient(patient.id);
  const nextAppt = allAppts.find(a => a.state !== "Completed" && a.state !== "Cancelled" && a.state !== "No-Show") || null;
  const sortedMsgs = [...messages].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const fullName = `${patient.firstName} ${patient.lastName}`;

  const apptStateBadge = UI.apptStatus;
  const dirBadge = UI.direction;
  const chBadge = UI.channel;
  const statusBadge = UI.delivery;
  const eventBadge = UI.event;

  function consentRow(label, key, value) {
    const locked = key === "sms" && patient.consent.carrierStop;
    const onCls  = (value && !locked) ? "psm2-toggle-btn psm2-toggle-btn--on-active"  : "psm2-toggle-btn psm2-toggle-btn--inactive";
    const offCls = (!value)           ? "psm2-toggle-btn psm2-toggle-btn--off-active" : "psm2-toggle-btn psm2-toggle-btn--inactive";
    return `
      <div class="psm2-consent-row">
        <span class="psm2-consent-label">${label}${locked ? ' <span class="pill pill-danger ml-2"><i data-lucide="lock" class="w-3 h-3"></i>Carrier STOP</span>' : ''}</span>
        <div class="psm2-toggle-group">
          <button class="${onCls}" onclick="togglePatientConsent('${patient.id}','${key}',true)">On</button>
          <button class="${offCls}" onclick="togglePatientConsent('${patient.id}','${key}',false)">Off</button>
        </div>
      </div>`;
  }

  const backdrop = document.createElement("div");
  backdrop.id = "psm-backdrop";
  backdrop.className = "asm-backdrop";
  backdrop.style.zIndex = "300";
  backdrop.onclick = function(e) { if (e.target === backdrop) closePatientSummaryModal(); };

  backdrop.innerHTML = `
    <div class="asm-modal" style="max-width:1000px;display:flex;flex-direction:column;height:90vh;">

      <!-- App bar -->
      <div class="asm-app-bar">
        <span class="asm-app-bar-title">Patient Summary</span>
        <div class="asm-app-bar-right">
          <button class="asm-app-bar-btn">
            <i data-lucide="circle-help" class="w-4 h-4 text-neutral-500"></i> Help
          </button>
          <button class="asm-close-btn" onclick="closePatientSummaryModal()">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>
      </div>

      <!-- Scrollable content wrapper -->
      <div style="flex:1;overflow-y:auto;">

      <!-- Patient card -->
      <div class="pro-ch-patient-card">
        <div class="pro-ch-patient-top">
          <div class="pro-ch-upload-box" onclick="return false;">
            <i data-lucide="camera" class="w-5 h-5"></i>
            Upload
          </div>
          <div class="pro-ch-patient-info">
            <div class="pro-ch-patient-meta">
              <div class="pro-ch-patient-name">${fullName}</div>
              <div class="pro-ch-patient-balance"><strong>Patient: $0.00</strong> &nbsp;|&nbsp; Insurance: $0.00</div>
            </div>
            <div class="pro-ch-action-buttons">
              <button class="pro-btn pro-btn--outline pro-btn--icon" onclick="return false;">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                Todo
              </button>
              <button class="pro-btn pro-btn--outline pro-btn--icon" onclick="return false;">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Noah
              </button>
              <button class="pro-btn pro-btn--outline pro-btn--icon" onclick="return false;">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                Schedule
              </button>
              <button class="pro-btn pro-btn--outline pro-btn--icon" onclick="return false;">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                Purchase
              </button>
              <button class="pro-btn pro-btn--outline pro-btn--icon" onclick="return false;">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                Forms
              </button>
              <button class="btn-icon" onclick="return false;" title="More"><i data-lucide="more-vertical" class="w-4 h-4"></i></button>
            </div>
          </div>
        </div>

        <!-- Patient fields grid -->
        <div class="pro-ch-field-grid">
          <div class="pro-ch-field">
            <div class="pro-ch-field-label">Patient ID</div>
            <div class="pro-ch-field-value">${patient.id}</div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-label">Last hearing test</div>
            <div class="pro-ch-field-value">No hearing tests</div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-inline">
              <div>
                <div class="pro-ch-field-label">Address</div>
                <div class="pro-ch-field-value">Not specified</div>
              </div>
              <span class="pro-ch-ok-badge"><i data-lucide="check" class="w-3 h-3"></i>OK to mail</span>
            </div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-label">Date of birth</div>
            <div class="pro-ch-field-value">Not specified</div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-label">Insurance company</div>
            <div class="pro-ch-field-value">None</div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-label">Battery</div>
            <div class="pro-ch-field-value">Not specified</div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-inline">
              <div>
                <div class="pro-ch-field-label">Email</div>
                <div class="pro-ch-field-value"><a href="mailto:${patient.email}" onclick="return false;">${patient.email}</a></div>
              </div>
              <span class="pro-ch-ok-badge"><i data-lucide="check" class="w-3 h-3"></i>OK to email</span>
            </div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-label">Insurance member ID</div>
            <div class="pro-ch-field-value">None</div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-label">HA warranty expiry</div>
            <div class="pro-ch-field-value">No warranties</div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-inline">
              <div>
                <div class="pro-ch-field-label">Phone (Cell)</div>
                <div class="pro-ch-field-value">${patient.phone}</div>
              </div>
              ${patient.consent.sms ? '<span class="pro-ch-ok-badge"><i data-lucide="check" class="w-3 h-3"></i>OK to call, text</span>' : ''}
            </div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-label">Financing</div>
            <div class="pro-ch-field-value">Unknown</div>
          </div>
          <div class="pro-ch-field">
            <div class="pro-ch-field-label">Next appointment</div>
            <div class="pro-ch-field-value">${nextAppt ? `${formatDate(nextAppt.date)} ${formatTime(nextAppt.time)}` : 'Nothing scheduled'}</div>
          </div>
        </div>
      </div>

      <!-- Tab bar -->
      <div class="pro-ch-tab-bar">
        <button class="pro-ch-tab active" id="tab-full-details" onclick="switchPatientSummaryTab('full-details', '${patient.id}')">Full details</button>
        <button class="pro-ch-tab" id="tab-chart-history" onclick="switchPatientSummaryTab('chart-history', '${patient.id}')">Chart history</button>
        <button class="pro-ch-tab" id="tab-hearing-summary" onclick="switchPatientSummaryTab('hearing-summary', '${patient.id}')">Hearing summary</button>
        <button class="pro-ch-tab" id="tab-equipment" onclick="switchPatientSummaryTab('equipment', '${patient.id}')">Equipment</button>
        <button class="pro-ch-tab" id="tab-documents" onclick="switchPatientSummaryTab('documents', '${patient.id}')">Documents</button>
        <button class="pro-ch-tab" id="tab-insurance" onclick="switchPatientSummaryTab('insurance', '${patient.id}')">Insurance</button>
        <button class="pro-ch-tab" id="tab-finance" onclick="switchPatientSummaryTab('finance', '${patient.id}')">Finance</button>
        <button class="pro-ch-tab" id="tab-scheduling" onclick="switchPatientSummaryTab('scheduling', '${patient.id}')">Scheduling</button>
      </div>

      <!-- Toolbar -->
      <div class="pro-ch-toolbar">
        <button class="pro-btn pro-btn--outline pro-btn--icon" onclick="return false;">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Print chart history
        </button>
        <button class="pro-btn pro-btn--outline pro-btn--icon" onclick="return false;">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Download chart history
        </button>
      </div>

      <!-- Tab content -->
      <div id="psm-tab-content">
        <!-- Content populated by switchPatientSummaryTab -->
      </div>

      </div><!-- /scrollable content wrapper -->

    </div><!-- /asm-modal -->
  `;

  document.body.appendChild(backdrop);
  if (typeof lucide !== "undefined") lucide.createIcons();
  
  // Render initial tab content
  renderPatientSummaryTabContent(patient, allAppts, sortedMsgs, apptStateBadge, dirBadge, chBadge, statusBadge, eventBadge, consentRow);
}

function closePatientSummaryModal() {
  const el = document.getElementById("psm-backdrop");
  if (el) el.remove();
  currentPatientSummaryTab = "full-details";
}

// ─── Tab switching ──────────────────────────────────────────────────────────────

function switchPatientSummaryTab(tabName, patientId) {
  currentPatientSummaryTab = tabName;
  
  // Update tab active states
  document.querySelectorAll('.pro-ch-tab').forEach(tab => tab.classList.remove('active'));
  document.getElementById(`tab-${tabName}`)?.classList.add('active');
  
  // Re-render content
  const patient = getPatientById(patientId);
  if (!patient) return;
  
  const thread = getThreadForPatient(patient.id);
  const messages = thread ? getMessagesForThread(thread.id) : [];
  const allAppts = getAppointmentsForPatient(patient.id);
  const sortedMsgs = [...messages].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  const apptStateBadge = UI.apptStatus;
  const dirBadge = UI.direction;
  const chBadge = UI.channel;
  const statusBadge = UI.delivery;
  const eventBadge = UI.event;

  function consentRow(label, key, value) {
    const locked = key === "sms" && patient.consent.carrierStop;
    const onCls  = (value && !locked) ? "psm2-toggle-btn psm2-toggle-btn--on-active"  : "psm2-toggle-btn psm2-toggle-btn--inactive";
    const offCls = (!value)           ? "psm2-toggle-btn psm2-toggle-btn--off-active" : "psm2-toggle-btn psm2-toggle-btn--inactive";
    return `
      <div class="psm2-consent-row">
        <span class="psm2-consent-label">${label}${locked ? ' <span class="pill pill-danger ml-2"><i data-lucide="lock" class="w-3 h-3"></i>Carrier STOP</span>' : ''}</span>
        <div class="psm2-toggle-group">
          <button class="${onCls}" onclick="togglePatientConsent('${patient.id}','${key}',true)">On</button>
          <button class="${offCls}" onclick="togglePatientConsent('${patient.id}','${key}',false)">Off</button>
        </div>
      </div>`;
  }
  
  renderPatientSummaryTabContent(patient, allAppts, sortedMsgs, apptStateBadge, dirBadge, chBadge, statusBadge, eventBadge, consentRow);
}

function renderPatientSummaryTabContent(patient, allAppts, sortedMsgs, apptStateBadge, dirBadge, chBadge, statusBadge, eventBadge, consentRow) {
  const container = document.getElementById('psm-tab-content');
  if (!container) return;
  
  if (currentPatientSummaryTab === 'full-details') {
    container.innerHTML = `
      <div class="pro-ch-main">
        <!-- Patient notes accordion -->
        <div class="pro-ch-accordion">
          <div class="pro-ch-accordion-header">
            <div class="pro-ch-accordion-header-left">
              <i data-lucide="chevron-down" class="w-4 h-4 text-neutral-400"></i>
              <span>Patient notes</span>
            </div>
            <button class="btn btn-tertiary btn-sm" onclick="return false;"><i data-lucide="plus" class="w-4 h-4"></i>Add note</button>
          </div>
          <div class="pro-ch-accordion-body">
            <p class="text-sm text-neutral-400 text-center py-5">No notes on file.</p>
          </div>
        </div>

        <!-- Appointments accordion -->
        <div class="pro-ch-accordion">
          <div class="pro-ch-accordion-header">
            <div class="pro-ch-accordion-header-left">
              <i data-lucide="chevron-down" class="w-4 h-4 text-neutral-400"></i>
              <span>Appointments</span>
            </div>
          </div>
          <div class="pro-ch-accordion-body">
            ${allAppts.length === 0
              ? '<p class="text-sm text-neutral-400 text-center py-5">No appointments on record.</p>'
              : allAppts.map(a => `
                <div class="psm2-appt-row">
                  <div class="min-w-0">
                    <div class="text-sm font-semibold text-ink">${a.type}</div>
                    <div class="text-xs text-neutral-500 mt-0.5">${formatDate(a.date)} · ${formatTime(a.time)} · ${a.provider}</div>
                  </div>
                  ${apptStateBadge(a.state)}
                </div>
              `).join("")}
          </div>
        </div>

        <!-- Communication History -->
        <div class="pro-ch-accordion">
          <div class="pro-ch-accordion-header">
            <div class="pro-ch-accordion-header-left">
              <i data-lucide="chevron-down" class="w-4 h-4 text-neutral-400"></i>
              <span>Communication History</span>
            </div>
            <span class="pill pill-neutral">${sortedMsgs.length} messages</span>
          </div>
          <div class="pro-ch-accordion-body" style="padding:0;overflow-x:auto;">
            <table class="psm2-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Dir</th>
                  <th>Channel</th>
                  <th>Event</th>
                  <th>Message</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${sortedMsgs.map(m => `
                  <tr onclick="closePatientSummaryModal(); navigateToThreadWithControllerUpdate('${m.threadId}')">
                    <td style="white-space:nowrap;">${formatTimestamp(m.timestamp)}</td>
                    <td>${dirBadge(m.direction)}</td>
                    <td>${chBadge(m.channel)}</td>
                    <td>${eventBadge(m.messageEvent)}</td>
                    <td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.body.replace(/\n/g, ' ').slice(0, 60)}${m.body.length > 60 ? '…' : ''}</td>
                    <td>${statusBadge(m.status)}</td>
                  </tr>
                `).join("")}
                ${sortedMsgs.length === 0 ? '<tr><td colspan="6" class="text-center py-5 text-neutral-400">No messages yet.</td></tr>' : ''}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Consent Status -->
        <div class="pro-ch-accordion">
          <div class="pro-ch-accordion-header">
            <div class="pro-ch-accordion-header-left">
              <i data-lucide="chevron-down" class="w-4 h-4 text-neutral-400"></i>
              <span>Consent Status</span>
            </div>
          </div>
          <div class="pro-ch-accordion-body" style="padding:4px 16px 8px;">
            ${consentRow("SMS", "sms", patient.consent.sms)}
            ${consentRow("Email", "email", patient.consent.email)}
            ${consentRow("Appointment Reminders", "appointment", patient.consent.appointment)}
            ${consentRow("Marketing", "marketing", patient.consent.marketing)}
            ${patient.consent.carrierStop ? '<div class="mt-3 mb-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-100 text-xs font-medium text-red-700"><i data-lucide="lock" class="w-3.5 h-3.5 shrink-0"></i>Carrier STOP active — SMS consent is locked until patient texts START.</div>' : ''}
          </div>
        </div>
      </div>
    `;
  } else {
    // Placeholder for other tabs
    const tabTitles = {
      'chart-history': 'Chart history',
      'hearing-summary': 'Hearing summary',
      'equipment': 'Equipment data',
      'documents': 'Documents',
      'insurance': 'Insurance information',
      'finance': 'Finance information',
      'scheduling': 'Scheduling tools'
    };
    container.innerHTML = `
      <div class="pro-ch-placeholder">
        <div class="w-12 h-12 mx-auto mb-3 rounded-2xl bg-primary-100 flex items-center justify-center"><i data-lucide="layout-panel-top" class="w-6 h-6 text-primary-600"></i></div>
        <div class="text-sm font-semibold text-ink">${tabTitles[currentPatientSummaryTab] || 'Content'}</div>
        <div class="text-sm text-neutral-500 mt-1">Coming soon</div>
      </div>
    `;
  }
  if (typeof lucide !== "undefined") lucide.createIcons();
}

// ─── Consent toggle helper ──────────────────────────────────────────────────────

function togglePatientConsent(patientId, key, value) {
  const patient = getPatientById(patientId);
  if (!patient) return;
  if (key === "sms" && patient.consent.carrierStop) {
    showToast("SMS is locked by carrier STOP. Patient must text START.", "warning");
    return;
  }
  patient.consent[key] = value;
  commitChange();
  showToast(`${key.charAt(0).toUpperCase() + key.slice(1)} consent ${value ? 'enabled' : 'disabled'}.`, "success");
  openPatientSummaryModal(patientId);
}
