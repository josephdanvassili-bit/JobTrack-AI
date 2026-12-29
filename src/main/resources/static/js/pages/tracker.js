/* Application Tracker (kanban board) */
let applications = [];
const board = document.getElementById("board");
const modal = document.getElementById("app-modal");
const backdrop = document.getElementById("backdrop");
const form = document.getElementById("app-form");

function findJob(internshipId) {
  return SAMPLE_INTERNSHIPS.find((j) => j.id === internshipId);
}

function cardHtml(app) {
  const job = findJob(app.internshipId) || { company: app.company, color: "#6B7280" };
  return `
    <article class="app-card" draggable="true" data-id="${app.id}">
      <div class="app-card-top">
        ${companyLogo({ ...job, company: app.company }, "sm")}
        <div>
          <strong>${escapeHtml(app.title)}</strong>
          <span>${escapeHtml(app.company)}</span>
        </div>
      </div>
      ${app.nextStep ? `<div class="next-step">${escapeHtml(app.nextStep)}</div>` : ""}
      <span class="muted" style="font-size:12px">${app.appliedDate ? `Applied ${formatDate(app.appliedDate)}` : "Not applied yet"}</span>
      <div class="app-card-foot">
        <label class="sr-only" for="status-${app.id}">Stage for ${escapeHtml(app.title)}</label>
        <select class="input status-select" id="status-${app.id}" data-id="${app.id}">
          ${APPLICATION_STATUSES.map((s) => `<option value="${s.key}" ${s.key === app.status ? "selected" : ""}>${s.label}</option>`).join("")}
        </select>
        <button type="button" class="btn btn-ghost btn-sm edit-btn" data-id="${app.id}">Edit</button>
      </div>
    </article>`;
}

function renderBoard() {
  board.innerHTML = APPLICATION_STATUSES.map((status) => {
    const items = applications.filter((a) => a.status === status.key);
    return `
      <section class="column" data-status="${status.key}" aria-labelledby="col-${status.key}">
        <div class="column-head">
          <h2 id="col-${status.key}">${status.label}</h2>
          <span class="count">${items.length}</span>
        </div>
        ${items.map(cardHtml).join("") || '<p class="muted" style="font-size:13px;padding:4px">Nothing here yet.</p>'}
      </section>`;
  }).join("");
}

async function moveApplication(id, status) {
  const app = applications.find((a) => a.id === id);
  if (!app || app.status === status) return;
  try {
    const updated = await API.updateApplication(id, { status });
    Object.assign(app, updated);
    renderBoard();
    toast(`Moved to ${statusLabel(status)}`);
  } catch (err) {
    toast(err.message, "error");
  }
}

/* ----- Drag and drop ----- */
let draggedId = null;
board.addEventListener("dragstart", (e) => {
  const card = e.target.closest(".app-card");
  if (!card) return;
  draggedId = Number(card.dataset.id);
  card.classList.add("dragging");
  e.dataTransfer.effectAllowed = "move";
});
board.addEventListener("dragend", (e) => {
  e.target.closest(".app-card")?.classList.remove("dragging");
  board.querySelectorAll(".drag-over").forEach((c) => c.classList.remove("drag-over"));
});
board.addEventListener("dragover", (e) => {
  const column = e.target.closest(".column");
  if (!column) return;
  e.preventDefault();
  board.querySelectorAll(".drag-over").forEach((c) => c !== column && c.classList.remove("drag-over"));
  column.classList.add("drag-over");
});
board.addEventListener("drop", (e) => {
  const column = e.target.closest(".column");
  if (!column || draggedId === null) return;
  e.preventDefault();
  moveApplication(draggedId, column.dataset.status);
  draggedId = null;
});

/* ----- Status select + edit ----- */
board.addEventListener("change", (e) => {
  if (e.target.classList.contains("status-select")) {
    moveApplication(Number(e.target.dataset.id), e.target.value);
  }
});
board.addEventListener("click", (e) => {
  const edit = e.target.closest(".edit-btn");
  if (edit) openModal(applications.find((a) => a.id === Number(edit.dataset.id)));
});

/* ----- Modal ----- */
document.getElementById("app-status").innerHTML = APPLICATION_STATUSES.map((s) => `<option value="${s.key}">${s.label}</option>`).join("");

let lastFocused = null;
function openModal(app = null) {
  lastFocused = document.activeElement;
  form.reset();
  document.getElementById("app-error").textContent = "";
  document.getElementById("modal-title").textContent = app ? "Edit application" : "Add application";
  document.getElementById("delete-app-btn").hidden = !app;
  document.getElementById("app-id").value = app ? app.id : "";
  if (app) {
    form.company.value = app.company;
    form.title.value = app.title;
    form.status.value = app.status;
    form.appliedDate.value = app.appliedDate || "";
    form.nextStep.value = app.nextStep || "";
    form.notes.value = app.notes || "";
  } else {
    form.status.value = "APPLIED";
    form.appliedDate.value = todayISO();
  }
  modal.classList.add("open");
  backdrop.classList.add("open");
  form.company.focus();
}

function closeModal() {
  modal.classList.remove("open");
  backdrop.classList.remove("open");
  lastFocused?.focus();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("app-error");
  if (!form.company.value.trim() || !form.title.value.trim()) {
    errorEl.textContent = "Company and role are required.";
    return;
  }
  const data = {
    company: form.company.value.trim(),
    title: form.title.value.trim(),
    status: form.status.value,
    appliedDate: form.appliedDate.value || null,
    nextStep: form.nextStep.value.trim(),
    notes: form.notes.value.trim(),
  };
  const id = Number(document.getElementById("app-id").value);
  try {
    if (id) {
      const updated = await API.updateApplication(id, data);
      Object.assign(applications.find((a) => a.id === id), updated);
      toast("Application updated");
    } else {
      const created = await API.createApplication({ internshipId: null, ...data });
      applications.push(created);
      toast("Application added");
    }
    renderBoard();
    closeModal();
  } catch (err) {
    errorEl.textContent = err.message;
  }
});

document.getElementById("delete-app-btn").addEventListener("click", async () => {
  const id = Number(document.getElementById("app-id").value);
  if (!confirm("Delete this application?")) return;
  try {
    await API.deleteApplication(id);
    applications = applications.filter((a) => a.id !== id);
    renderBoard();
    closeModal();
    toast("Application deleted");
  } catch (err) {
    toast(err.message, "error");
  }
});

document.getElementById("add-app-btn").addEventListener("click", () => openModal());
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("modal-cancel").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => e.target === modal && closeModal());
document.addEventListener("keydown", (e) => e.key === "Escape" && modal.classList.contains("open") && closeModal());

document.addEventListener("DOMContentLoaded", async () => {
  try {
    applications = await API.getApplications();
    renderBoard();
  } catch (err) {
    toast(err.message, "error");
  }
});
