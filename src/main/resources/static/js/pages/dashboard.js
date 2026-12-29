/* Dashboard page */
async function loadDashboard() {
  try {
    const [user, applications, recommended, savedIds, allJobs] = await Promise.all([
      API.getProfile(),
      API.getApplications(),
      API.getRecommended(4),
      API.getSaved(),
      API.getInternships(),
    ]);

    const firstName = user.fullName.split(" ")[0];
    document.getElementById("greeting").textContent = `Welcome back, ${firstName}`;

    renderStats(applications, savedIds);
    renderRecommendations(recommended);
    renderRecentApps(applications);
    renderDeadlines(allJobs, savedIds, applications);
    renderProfileTip(user, recommended);
  } catch (err) {
    toast(err.message, "error");
  }
}

function renderStats(applications, savedIds) {
  const count = (status) => applications.filter((a) => a.status === status).length;
  const submitted = applications.filter((a) => a.status !== "WISHLIST").length;
  const stats = [
    { label: "Applications sent", value: submitted },
    { label: "Interviews", value: count("INTERVIEWING") },
    { label: "Offers", value: count("OFFER") },
    { label: "Saved internships", value: savedIds.length },
  ];
  document.getElementById("stats").innerHTML = stats
    .map((s) => `<div class="card stat"><span>${s.label}</span><strong>${s.value}</strong></div>`)
    .join("");
}

function renderRecommendations(jobs) {
  document.getElementById("recommendations").innerHTML = jobs
    .map(
      (job) => `
      <a class="rec-item" href="internships.html?id=${job.id}">
        ${companyLogo(job)}
        <div class="info">
          <strong>${escapeHtml(job.title)}</strong>
          <div class="meta">
            <span>${escapeHtml(job.company)}</span>
            <span>${icon("pin", 14)}${escapeHtml(job.location)}</span>
            <span>${icon("money", 14)}${formatStipend(job.stipend)}</span>
          </div>
        </div>
        ${matchRing(job.matchScore, "sm")}
      </a>`
    )
    .join("");
}

function renderRecentApps(applications) {
  const recent = applications
    .filter((a) => a.appliedDate)
    .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate))
    .slice(0, 4);

  const el = document.getElementById("recent-apps");
  if (!recent.length) {
    el.innerHTML = `<p class="empty">No applications yet. <a href="internships.html">Find your first internship</a>.</p>`;
    return;
  }
  el.innerHTML = recent
    .map(
      (a) => `
      <div class="list-row">
        <div>
          <strong>${escapeHtml(a.title)}</strong>
          <span class="muted">${escapeHtml(a.company)} · Applied ${formatDate(a.appliedDate)}</span>
        </div>
        <span class="status-pill status-${a.status}">${statusLabel(a.status)}</span>
      </div>`
    )
    .join("");
}

function renderDeadlines(allJobs, savedIds, applications) {
  const trackedIds = new Set([...savedIds, ...applications.filter((a) => a.status === "WISHLIST").map((a) => a.internshipId)]);
  const upcoming = allJobs
    .filter((job) => trackedIds.has(job.id) && daysUntil(job.deadline) >= 0)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 5);

  const el = document.getElementById("deadlines");
  if (!upcoming.length) {
    el.innerHTML = `<p class="empty">Save internships to see their deadlines here.</p>`;
    return;
  }
  el.innerHTML = upcoming
    .map((job) => {
      const days = daysUntil(job.deadline);
      return `
      <div class="list-row">
        <div>
          <strong><a href="internships.html?id=${job.id}">${escapeHtml(job.company)}</a></strong>
          <span class="muted">${escapeHtml(job.title)}</span>
        </div>
        <span class="deadline-days ${days <= 14 ? "urgent" : ""}">${days === 0 ? "Today" : `${days} days`}</span>
      </div>`;
    })
    .join("");
}

function renderProfileTip(user, recommended) {
  const fields = ["fullName", "email", "university", "major", "graduationYear", "gpa", "location", "bio"];
  const filled = fields.filter((f) => user[f]).length + (user.skills.length >= 5 ? 1 : 0) + (user.interests.length ? 1 : 0);
  const percent = Math.round((filled / (fields.length + 2)) * 100);

  // Find a skill many top matches ask for that the user doesn't list yet.
  const mine = user.skills.map((s) => s.toLowerCase());
  const counts = {};
  recommended.forEach((job) =>
    job.skills.forEach((s) => {
      if (!mine.includes(s.toLowerCase())) counts[s] = (counts[s] || 0) + 1;
    })
  );
  const topMissing = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

  document.getElementById("profile-tip").innerHTML = `
    <h2>${icon("spark", 18)} AI career tip</h2>
    <p>${
      topMissing
        ? `${topMissing[1]} of your top matches ask for <strong>${escapeHtml(topMissing[0])}</strong>. If you've used it in a class or project, add it to your profile to boost your match scores.`
        : "Your skills cover your top matches well. Run an AI resume review to make sure recruiters see them."
    }</p>
    <div style="display:flex;justify-content:space-between;font-size:13px"><span>Profile strength</span><strong>${percent}%</strong></div>
    <div class="progress" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100" aria-label="Profile strength"><div style="width:${percent}%"></div></div>
    <a href="profile.html" class="btn btn-sm" style="margin-top:16px">Update profile</a>
  `;
}

document.addEventListener("DOMContentLoaded", loadDashboard);
