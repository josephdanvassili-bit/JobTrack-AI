/* Find Internships page: search, filters, details drawer, save & apply */
const state = {
  jobs: [],
  saved: new Set(),
  applications: [],
};

const grid = document.getElementById("job-grid");
const filtersForm = document.getElementById("filters");
const drawer = document.getElementById("drawer");
const backdrop = document.getElementById("backdrop");
let lastFocused = null;

function currentFilters() {
  return {
    query: document.getElementById("query").value.trim(),
    category: document.getElementById("category").value,
    mode: document.getElementById("mode").value,
  };
}

async function loadJobs() {
  try {
    state.jobs = await API.getInternships(currentFilters());
    renderJobs();
  } catch (err) {
    toast(err.message, "error");
  }
}

function sortJobs(jobs) {
  const sort = document.getElementById("sort").value;
  const copy = [...jobs];
  if (sort === "match") copy.sort((a, b) => b.matchScore - a.matchScore);
  if (sort === "newest") copy.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
  if (sort === "stipend") copy.sort((a, b) => b.stipend - a.stipend);
  if (sort === "deadline") copy.sort((a, b) => a.deadline.localeCompare(b.deadline));
  return copy;
}

function hasApplied(jobId) {
  return state.applications.some((a) => a.internshipId === jobId && a.status !== "WISHLIST");
}

function renderJobs() {
  let jobs = sortJobs(state.jobs);
  if (document.getElementById("saved-only").checked) jobs = jobs.filter((j) => state.saved.has(j.id));

  document.getElementById("result-count").textContent = `${jobs.length} internship${jobs.length === 1 ? "" : "s"} found`;

  if (!jobs.length) {
    grid.innerHTML = `<div class="card empty" style="grid-column:1/-1">No internships match those filters. Try a broader search.</div>`;
    return;
  }

  grid.innerHTML = jobs
    .map((job) => {
      const saved = state.saved.has(job.id);
      return `
      <article class="card job-card" data-id="${job.id}">
        <div class="job-card-top">
          ${companyLogo(job)}
          <div class="info">
            <h3><button type="button" class="open-job" data-id="${job.id}">${escapeHtml(job.title)}</button></h3>
            <p class="company">${escapeHtml(job.company)}</p>
          </div>
          ${matchRing(job.matchScore)}
        </div>
        <div class="meta">
          <span>${icon("pin", 14)}${escapeHtml(job.location)} · ${escapeHtml(job.mode)}</span>
          <span>${icon("clock", 14)}${postedLabel(job.postedDaysAgo)}</span>
        </div>
        <div class="tags">
          ${job.skills
            .slice(0, 4)
            .map((s) => `<span class="tag ${job.matchedSkills.includes(s) ? "matched" : ""}">${escapeHtml(s)}</span>`)
            .join("")}
        </div>
        <div class="job-card-foot">
          <span class="stipend">${formatStipend(job.stipend)}</span>
          <div style="display:flex;gap:6px">
            ${hasApplied(job.id) ? '<span class="status-pill status-APPLIED">Applied</span>' : ""}
            <button type="button" class="btn btn-secondary btn-sm btn-icon save-btn ${saved ? "is-saved" : ""}" data-id="${job.id}" aria-pressed="${saved}" aria-label="${saved ? "Unsave" : "Save"} ${escapeHtml(job.title)}">${icon("bookmark", 16)}</button>
          </div>
        </div>
      </article>`;
    })
    .join("");
}

async function toggleSave(jobId) {
  const shouldSave = !state.saved.has(jobId);
  try {
    await API.toggleSaved(jobId, shouldSave);
    shouldSave ? state.saved.add(jobId) : state.saved.delete(jobId);
    toast(shouldSave ? "Saved to your list" : "Removed from saved");
    renderJobs();
    if (drawer.classList.contains("open")) openJob(jobId, false);
  } catch (err) {
    toast(err.message, "error");
  }
}

async function applyTo(job) {
  try {
    const existing = state.applications.find((a) => a.internshipId === job.id);
    if (existing) {
      const updated = await API.updateApplication(existing.id, { status: "APPLIED", appliedDate: existing.appliedDate || todayISO() });
      Object.assign(existing, updated);
    } else {
      const created = await API.createApplication({
        internshipId: job.id,
        company: job.company,
        title: job.title,
        status: "APPLIED",
        appliedDate: todayISO(),
        nextStep: "Waiting for response",
      });
      state.applications.push(created);
    }
    toast(`Applied to ${job.company}. Added to your tracker.`);
    renderJobs();
    openJob(job.id, false);
  } catch (err) {
    toast(err.message, "error");
  }
}

/* ----- Details drawer ----- */
async function openJob(id, moveFocus = true) {
  const job = state.jobs.find((j) => j.id === id) || (await API.getInternship(id));
  const saved = state.saved.has(job.id);
  const applied = hasApplied(job.id);
  const missing = job.skills.filter((s) => !job.matchedSkills.includes(s));

  document.getElementById("drawer-body").innerHTML = `
    <div class="detail-top">
      ${companyLogo(job, "lg")}
      <div class="info">
        <h2 id="drawer-title">${escapeHtml(job.title)}</h2>
        <p class="muted">${escapeHtml(job.company)} · ${escapeHtml(job.location)}</p>
      </div>
    </div>

    <div class="match-panel">
      ${matchRing(job.matchScore)}
      <p>You match <strong>${job.matchedSkills.length} of ${job.skills.length}</strong> required skills.
      ${missing.length ? `Consider building experience in ${missing.map(escapeHtml).join(", ")}.` : "You're a strong fit — apply soon."}</p>
    </div>

    <div class="detail-facts">
      <div><span>Stipend</span><strong>${formatStipend(job.stipend)}</strong></div>
      <div><span>Term</span><strong>${escapeHtml(job.term)}</strong></div>
      <div><span>Duration</span><strong>${escapeHtml(job.duration)}</strong></div>
      <div><span>Apply by</span><strong>${formatDate(job.deadline)}</strong></div>
      <div><span>Work mode</span><strong>${escapeHtml(job.mode)}</strong></div>
      <div><span>Applicants</span><strong>${job.applicants}</strong></div>
    </div>

    <div class="detail-actions">
      <button type="button" class="btn btn-primary" id="apply-btn" ${applied ? "disabled" : ""}>${applied ? "Applied" : "Apply now"}</button>
      <button type="button" class="btn btn-secondary ${saved ? "is-saved" : ""}" id="drawer-save" aria-pressed="${saved}">${icon("bookmark", 16)}${saved ? "Saved" : "Save"}</button>
    </div>

    <section><h3>About the role</h3><p class="muted">${escapeHtml(job.description)}</p></section>
    <section><h3>What you&apos;ll do</h3><ul class="bullets">${job.responsibilities.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul></section>
    <section><h3>Requirements</h3><ul class="bullets">${job.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul></section>
    <section><h3>Skills</h3><div class="tags">${job.skills
      .map((s) => `<span class="tag ${job.matchedSkills.includes(s) ? "matched" : "missing"}">${job.matchedSkills.includes(s) ? icon("check", 12) : ""}${escapeHtml(s)}</span>`)
      .join("")}</div></section>
  `;

  document.getElementById("apply-btn").addEventListener("click", () => applyTo(job));
  document.getElementById("drawer-save").addEventListener("click", () => toggleSave(job.id));

  if (!drawer.classList.contains("open")) {
    lastFocused = document.activeElement;
    drawer.classList.add("open");
    backdrop.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    history.replaceState(null, "", `?id=${job.id}`);
  }
  if (moveFocus) document.getElementById("drawer-close").focus();
}

function closeDrawer() {
  drawer.classList.remove("open");
  backdrop.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  history.replaceState(null, "", location.pathname);
  if (lastFocused) lastFocused.focus();
}

/* ----- Events ----- */
let searchTimer;
filtersForm.addEventListener("input", (e) => {
  if (e.target.id === "query") {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadJobs, 250);
  }
});
filtersForm.addEventListener("change", (e) => {
  if (e.target.id === "category" || e.target.id === "mode") loadJobs();
  else renderJobs();
});
filtersForm.addEventListener("submit", (e) => {
  e.preventDefault();
  loadJobs();
});
document.getElementById("clear-filters").addEventListener("click", () => {
  filtersForm.reset();
  loadJobs();
});

grid.addEventListener("click", (e) => {
  const saveBtn = e.target.closest(".save-btn");
  if (saveBtn) {
    e.stopPropagation();
    toggleSave(Number(saveBtn.dataset.id));
    return;
  }
  const card = e.target.closest(".job-card");
  if (card) openJob(Number(card.dataset.id));
});

document.getElementById("drawer-close").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && drawer.classList.contains("open")) closeDrawer();
});

/* ----- Init ----- */
document.addEventListener("DOMContentLoaded", async () => {
  const [saved, applications] = await Promise.all([API.getSaved(), API.getApplications()]);
  state.saved = new Set(saved);
  state.applications = applications;
  await loadJobs();

  const idFromUrl = Number(new URLSearchParams(location.search).get("id"));
  if (idFromUrl) openJob(idFromUrl);
});
