// Patient Comms Prototype — Hash Router

// ─── Module → Route mapping ─────────────────────────────────────────────────────
// Top-level modules in the dropdown, each maps to a default route and sidebar config
const MODULE_CONFIG = {
  scheduler: {
    label: "Scheduler",
    defaultRoute: "scheduler",
    sidebar: [] // Calendar uses the full width
  },
  dashboard: {
    label: "Dashboard",
    defaultRoute: "dashboard",
    sidebar: [] // No contextual sidebar for dashboard
  },
  communications: {
    label: "Communications",
    defaultRoute: "inbox",
    sidebar: "custom-communications"
  },
  settings: {
    label: "Company Settings",
    defaultRoute: "settings/message-events",
    sidebar: [
      { route: "settings/message-events", icon: "mail", label: "Message Events", section: "Messaging" },
      { route: "settings/quiet-hours", icon: "moon", label: "Quiet Hours", section: "Messaging" },
      { route: "settings/templated-responses", icon: "message-circle", label: "Templated Responses", section: "Messaging" },
    ]
  },
  "clinic-settings": {
    label: "Clinic Settings",
    defaultRoute: "clinic-settings/contact-info",
    sidebar: [
      { route: "clinic-settings/contact-info", icon: "building", label: "Communication Channels", section: "Messaging" }
    ]
  },
  reports: {
    label: "Reports",
    defaultRoute: "comm-log",
    sidebar: [
      { route: "comm-log", icon: "file-text", label: "Comms Log" }
    ]
  }
};

// Determine which module a route belongs to
function getModuleForRoute(route) {
  if (route === "scheduler" || route === "outcome") return "scheduler";
  if (route === "dashboard") return "dashboard";
  if (route === "inbox" || route === "inbox/thread") return "communications";
  if (route === "settings") return "settings";
  if (route === "patient") return "dashboard";
  if (route === "comm-log") return "reports";
  if (route === "clinic-settings") return "clinic-settings";
  return "dashboard";
}

let currentModule = "scheduler";

// ─── Module dropdown functions (global) ─────────────────────────────────────────

function toggleModuleDropdown() {
  const dropdown = document.getElementById("module-dropdown");
  if (dropdown) dropdown.classList.toggle("hidden");
}

function selectModule(module) {
  const config = MODULE_CONFIG[module];
  if (!config) return;
  currentModule = module;
  updateModuleLabel();
  toggleModuleDropdown();
  router.navigateTo(config.defaultRoute);
}

function updateModuleLabel() {
  const label = document.getElementById("module-dropdown-label");
  const config = MODULE_CONFIG[currentModule];
  if (label && config) {
    label.textContent = config.label;
  }
  document.querySelectorAll("#module-dropdown [data-module]").forEach(el => {
    el.classList.toggle("menu-item-active", el.dataset.module === currentModule);
  });
}

// Close dropdown when clicking outside
document.addEventListener("click", function (e) {
  const wrapper = document.getElementById("module-dropdown-wrapper");
  const dropdown = document.getElementById("module-dropdown");
  if (wrapper && dropdown && !wrapper.contains(e.target)) {
    dropdown.classList.add("hidden");
  }
  const clinicWrapper = document.getElementById("clinic-picker-wrapper");
  const clinicDropdown = document.getElementById("clinic-picker-dropdown");
  if (clinicWrapper && clinicDropdown && !clinicWrapper.contains(e.target)) {
    clinicDropdown.classList.add("hidden");
  }
});

function toggleClinicPicker() {
  const dropdown = document.getElementById("clinic-picker-dropdown");
  if (dropdown) dropdown.classList.toggle("hidden");
}

// ─── Communications Sidebar Builder ─────────────────────────────────────────────

function buildCommunicationsSidebar(sidebar) {
  const unreadCount = (typeof getUnreadCount === 'function') ? getUnreadCount() : 0;
  const starredCount = (typeof getStarredCount === 'function') ? getStarredCount() : 0;
  const failedCount = (typeof getFailedCount === 'function') ? getFailedCount() : 0;
  const atRiskCount = (typeof getAtRiskCount === 'function') ? getAtRiskCount() : 0;
  const rescheduleCount = (typeof getRescheduleCount === 'function') ? getRescheduleCount() : 0;
  const noShowCount = (typeof getNoShowCount === 'function') ? getNoShowCount() : 0;
  const readCount = (typeof getReadCount === 'function') ? getReadCount() : 0;
  const filters = [
    { key: "all",        label: "All",        icon: "inbox",          badge: null },
    { key: "unread",     label: "Unread",     icon: "mail",           badge: unreadCount,     tone: "primary" },
    { key: "read",       label: "Read",       icon: "mail-open",      badge: readCount,       tone: "neutral" },
    { key: "---", label: "Needs attention" },
    { key: "failed",     label: "Failed",     icon: "circle-alert",   badge: failedCount,     tone: "danger" },
    { key: "at-risk",    label: "At-Risk",    icon: "triangle-alert", badge: atRiskCount,     tone: "warning" },
    { key: "reschedule", label: "Reschedule", icon: "calendar-clock", badge: rescheduleCount, tone: "danger" },
    { key: "no-show",    label: "No-Show",    icon: "user-x",         badge: noShowCount,     tone: "danger" },
    { key: "---", label: "Organize" },
    { key: "starred",    label: "Starred",    icon: "star",           badge: starredCount,    tone: "warning" },
    { key: "archived",   label: "Archived",   icon: "archive",        badge: null }
  ];
  const badgeTones = {
    primary: "bg-primary-100 text-primary-700",
    neutral: "bg-neutral-100 text-neutral-600",
    danger:  "bg-red-50 text-red-700",
    warning: "bg-amber-100 text-amber-800"
  };

  sidebar.innerHTML = `
    <div class="flex flex-col gap-0.5">
      <div class="section-label px-3 pb-2">Messages</div>
      ${filters.map(f => {
        if (f.key === '---') return `<div class="section-label px-3 pt-4 pb-2">${f.label}</div>`;
        const isActive = (typeof inboxFilter !== 'undefined' ? inboxFilter : 'all') === f.key;
        const badgeHtml = f.badge > 0
          ? `<span class="nav-badge ${isActive ? 'bg-white/20 text-white' : badgeTones[f.tone]}">${f.badge}</span>`
          : '';
        return `
          <div onclick="${f.key === 'all' ? 'resetInboxAll()' : `router.navigateTo('inbox', {filter: '${f.key}'})`};"
            class="nav-item ${isActive ? 'nav-item-active' : ''}">
            <i data-lucide="${f.icon}" class="w-4 h-4 shrink-0 ${isActive ? '' : 'text-neutral-500'}"></i>
            <span class="flex-1">${f.label}</span>
            ${badgeHtml}
          </div>
        `;
      }).join("")}
    </div>
  `;

  if (typeof lucide !== "undefined") lucide.createIcons();
}

// ─── Router ─────────────────────────────────────────────────────────────────────

const router = (function () {
  const screens = {};
  let currentRoute = null;
  let currentParams = {};

  function registerScreen(route, renderFn) {
    screens[route] = renderFn;
  }

  function parseHash() {
    const hash = location.hash.slice(1) || "scheduler";
    const [pathWithParams] = hash.split("?");
    const path = pathWithParams;

    // Extract query params
    const params = {};
    const qIdx = hash.indexOf("?");
    if (qIdx !== -1) {
      const qs = hash.slice(qIdx + 1);
      qs.split("&").forEach(pair => {
        const [k, v] = pair.split("=");
        params[decodeURIComponent(k)] = decodeURIComponent(v || "");
      });
    }

    // Match routes
    // #inbox/thread/:id
    const threadMatch = path.match(/^inbox\/thread\/(.+)$/);
    if (threadMatch) {
      return { route: "inbox/thread", params: { ...params, threadId: threadMatch[1] } };
    }

    // #settings/:subpage
    const settingsMatch = path.match(/^settings\/(.+)$/);
    if (settingsMatch) {
      return { route: "settings", params: { ...params, subpage: settingsMatch[1] } };
    }
    if (path === "settings") {
      return { route: "settings", params: { ...params, subpage: "message-events" } };
    }

    // #clinic-settings/:subpage
    const clinicSettingsMatch = path.match(/^clinic-settings\/(.+)$/);
    if (clinicSettingsMatch) {
      return { route: "clinic-settings", params: { ...params, subpage: clinicSettingsMatch[1] } };
    }
    if (path === "clinic-settings") {
      return { route: "clinic-settings", params: { ...params, subpage: "contact-info" } };
    }

    // #outcome/:visitId
    const outcomeMatch = path.match(/^outcome\/(.+)$/);
    if (outcomeMatch) {
      return { route: "outcome", params: { ...params, visitId: outcomeMatch[1] } };
    }

    // #patient/:id
    const patientMatch = path.match(/^patient\/(.+)$/);
    if (patientMatch) {
      return { route: "patient", params: { ...params, patientId: patientMatch[1] } };
    }

    // Direct routes: dashboard, inbox, comm-log, patients
    return { route: path, params };
  }

  function render() {
    const { route, params } = parseHash();
    const prevRoute = currentRoute;
    currentRoute = route;
    currentParams = params;

    // Lock controller when navigating away from a thread drilldown
    if (prevRoute === "inbox/thread" && route !== "inbox/thread") {
      if (typeof clearControllerThread === "function") clearControllerThread();
    }

    // Update active module
    currentModule = getModuleForRoute(route);
    updateModuleLabel();

    // Find matching screen
    let renderFn = screens[route];
    if (!renderFn) {
      renderFn = screens["dashboard"];
      currentRoute = "dashboard";
      currentModule = "dashboard";
      updateModuleLabel();
    }

    const contentArea = document.getElementById("content-area");
    if (contentArea && renderFn) {
      renderFn(contentArea, params);
    }

    buildSidebar();
    updateControllerVisibility(route);
  }

  function rerenderCurrentScreen() {
    render();
  }

  function updateControllerVisibility(route) {
    const isInbox = route === "inbox" || route === "inbox/thread";
    const panel   = document.getElementById("controller-panel");
    const trigger = document.getElementById("controller-trigger");
    if (panel)   panel.style.display   = isInbox ? "" : "none";
    if (trigger) trigger.style.display = isInbox ? "" : "none";
    if (typeof toggleController === "function" && typeof controllerOpen !== "undefined") {
      if (isInbox && !controllerOpen) {
        toggleController(); // auto-open when entering inbox
      } else if (!isInbox && controllerOpen) {
        toggleController(); // close and remove body offset when leaving inbox
      }
    }
  }

  function navigateTo(route, params) {
    let hash = "#" + route;
    if (params && Object.keys(params).length) {
      const qs = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
      hash += "?" + qs;
    }
    location.hash = hash;
  }

  function buildSidebar() {
    const sidebar = document.getElementById("sidebar");
    if (!sidebar) return;

    const config = MODULE_CONFIG[currentModule];

    // Handle custom sidebars
    if (config && config.sidebar === "custom-communications") {
      sidebar.classList.remove("hidden");
      buildCommunicationsSidebar(sidebar);
      return;
    }

    if (!config || !config.sidebar || !config.sidebar.length) {
      sidebar.classList.add("hidden");
      return;
    }

    sidebar.classList.remove("hidden");

    // Group by section
    let html = "";
    let lastSection = null;

    config.sidebar.forEach(item => {
      if (item.section && item.section !== lastSection) {
        lastSection = item.section;
        html += `<div class="section-label px-3 ${lastSection === config.sidebar[0].section ? 'pt-0' : 'pt-4'} pb-2">${item.section}</div>`;
      }

      const isActive = currentRoute === "settings"
        ? item.route === `settings/${currentParams.subpage}`
        : currentRoute === "clinic-settings"
        ? item.route === `clinic-settings/${currentParams.subpage}`
        : item.route === currentRoute;

      const activeClass = isActive ? "nav-item nav-item-active" : "nav-item";

      html += `
        <div data-route="${item.route}" onclick="router.navigateTo('${item.route}')" class="${activeClass}">
          <i data-lucide="${item.icon}" class="w-4 h-4 shrink-0 ${isActive ? '' : 'text-neutral-500'}"></i>
          <span>${item.label}</span>
        </div>
      `;
    });

    sidebar.innerHTML = html;

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  function getCurrentRoute() {
    return currentRoute;
  }

  function getCurrentParams() {
    return currentParams;
  }

  // Listen for hash changes
  window.addEventListener("hashchange", render);

  // Initial render on DOM ready
  window.addEventListener("DOMContentLoaded", () => {
    render();
    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  });

  return {
    registerScreen,
    navigateTo,
    rerenderCurrentScreen,
    getCurrentRoute,
    getCurrentParams,
    parseHash,
    render
  };
})();
