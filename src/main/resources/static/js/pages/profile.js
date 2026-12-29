/* Profile page */
const profileForm = document.getElementById("profile-form");
const skillBox = document.getElementById("skill-box");
const skillEntry = document.getElementById("skill-entry");
const INTEREST_OPTIONS = ["Software", "Data", "Design", "Marketing", "Finance"];
const TEXT_FIELDS = ["fullName", "email", "university", "major", "graduationYear", "gpa", "bio", "preferredMode", "location"];

let profile = null;
let skills = [];

function renderSummary(user) {
  const initials = user.fullName.split(" ").map((p) => p[0]).join("").slice(0, 2);
  document.getElementById("profile-summary").innerHTML = `
    <span class="avatar" aria-hidden="true">${escapeHtml(initials)}</span>
    <h2>${escapeHtml(user.fullName)}</h2>
    <p class="muted">${escapeHtml(user.major)} · ${escapeHtml(user.university)}</p>
    <p class="muted" style="font-size:13px">Class of ${escapeHtml(user.graduationYear)}</p>
    <div class="tags" style="justify-content:center;margin-top:8px">
      ${user.skills.map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join("")}
    </div>`;
}

function renderSkills() {
  skillBox.querySelectorAll(".tag").forEach((t) => t.remove());
  skills.forEach((skill, index) => {
    const tag = document.createElement("span");
    tag.className = "tag matched";
    tag.innerHTML = `${escapeHtml(skill)}<button type="button" aria-label="Remove ${escapeHtml(skill)}" data-index="${index}">${icon("close", 12)}</button>`;
    skillBox.insertBefore(tag, skillEntry);
  });
}

function fillForm(user) {
  TEXT_FIELDS.forEach((field) => {
    profileForm[field].value = user[field] ?? "";
  });
  skills = [...user.skills];
  renderSkills();
  document.getElementById("interest-group").innerHTML = INTEREST_OPTIONS.map(
    (opt) => `<label><input type="checkbox" name="interests" value="${opt}" ${user.interests.includes(opt) ? "checked" : ""} /> ${opt}</label>`
  ).join("");
}

skillEntry.addEventListener("keydown", (e) => {
  if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229) return;
  if (e.key === "Enter" || e.key === ",") {
    e.preventDefault();
    const value = skillEntry.value.trim();
    if (value && !skills.some((s) => s.toLowerCase() === value.toLowerCase())) {
      skills.push(value);
      renderSkills();
    }
    skillEntry.value = "";
  }
  if (e.key === "Backspace" && !skillEntry.value && skills.length) {
    skills.pop();
    renderSkills();
  }
});

skillBox.addEventListener("click", (e) => {
  const remove = e.target.closest("button[data-index]");
  if (remove) {
    skills.splice(Number(remove.dataset.index), 1);
    renderSkills();
    skillEntry.focus();
  } else {
    skillEntry.focus();
  }
});

profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("profile-error");
  errorEl.textContent = "";

  if (!profileForm.fullName.value.trim()) return (errorEl.textContent = "Please enter your name.");
  if (!profileForm.email.checkValidity()) return (errorEl.textContent = "Please enter a valid email.");
  const gpa = profileForm.gpa.value.trim();
  if (gpa && (isNaN(gpa) || Number(gpa) < 0 || Number(gpa) > 4.0)) return (errorEl.textContent = "GPA must be between 0.0 and 4.0.");

  const updated = {};
  TEXT_FIELDS.forEach((f) => (updated[f] = profileForm[f].value.trim()));
  updated.graduationYear = Number(updated.graduationYear);
  updated.skills = skills;
  updated.interests = [...profileForm.querySelectorAll('input[name="interests"]:checked')].map((i) => i.value);

  const saveBtn = document.getElementById("save-btn");
  saveBtn.disabled = true;
  try {
    profile = await API.updateProfile(updated);
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(profile));
    renderSummary(profile);
    toast("Profile saved. Match scores updated.");
  } catch (err) {
    errorEl.textContent = err.message;
  } finally {
    saveBtn.disabled = false;
  }
});

document.getElementById("reset-btn").addEventListener("click", () => fillForm(profile));

document.addEventListener("DOMContentLoaded", async () => {
  try {
    profile = await API.getProfile();
    renderSummary(profile);
    fillForm(profile);
  } catch (err) {
    toast(err.message, "error");
  }
});
