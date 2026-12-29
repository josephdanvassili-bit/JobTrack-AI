/*
 * Builds the sidebar + top bar on every logged-in page.
 * Each app page sets <body data-page="dashboard"> etc. so the right link is highlighted.
 */
const NAV_LINKS = [
  { page: "dashboard", href: "dashboard.html", label: "Dashboard", icon: "dashboard" },
  { page: "internships", href: "internships.html", label: "Find Internships", icon: "search" },
  { page: "tracker", href: "tracker.html", label: "Application Tracker", icon: "board" },
  { page: "resume", href: "resume.html", label: "AI Resume Review", icon: "file" },
  { page: "profile", href: "profile.html", label: "Profile", icon: "user" },
];

function renderLayout() {
  if (!Auth.isLoggedIn()) {
    window.location.href = "login.html";
    return;
  }

  const current = document.body.dataset.page;
  const user = Auth.user() || SAMPLE_USER;
  const initials = user.fullName.split(" ").map((p) => p[0]).join("").slice(0, 2);

  const sidebar = document.getElementById("sidebar");
  sidebar.innerHTML = `
    <a href="dashboard.html" class="brand">
      <span class="brand-mark" aria-hidden="true">JT</span>
      <span>JobTrack <em>AI</em></span>
    </a>
    <nav aria-label="Main">
      <ul class="nav-list">
        ${NAV_LINKS.map(
          (link) => `
          <li>
            <a href="${link.href}" class="nav-link ${link.page === current ? "active" : ""}" ${link.page === current ? 'aria-current="page"' : ""}>
              ${icon(link.icon)}<span>${link.label}</span>
            </a>
          </li>`
        ).join("")}
      </ul>
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user">
        <span class="avatar" aria-hidden="true">${escapeHtml(initials)}</span>
        <div>
          <strong>${escapeHtml(user.fullName)}</strong>
          <span>${escapeHtml(user.major || "Student")}</span>
        </div>
      </div>
      <button type="button" class="nav-link logout-btn" id="logout-btn">${icon("logout")}<span>Log out</span></button>
    </div>
    ${CONFIG.USE_MOCK_DATA ? '<p class="mock-badge">Demo mode · sample data</p>' : ""}
  `;

  document.getElementById("logout-btn").addEventListener("click", () => Auth.logout());

  // Mobile menu
  const toggle = document.getElementById("menu-toggle");
  const overlay = document.getElementById("sidebar-overlay");
  const setOpen = (open) => {
    document.body.classList.toggle("sidebar-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.innerHTML = icon("menu", 22);
  toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("sidebar-open")));
  overlay.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
}

document.addEventListener("DOMContentLoaded", renderLayout);
