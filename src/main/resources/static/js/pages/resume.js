/* AI Resume Review page */
const resumeForm = document.getElementById("resume-form");
const resumeText = document.getElementById("resume-text");
const results = document.getElementById("results");

const SAMPLE_RESUME = `Alex Rivera
alex.rivera@riverside.edu | github.com/alexrivera | Chicago, IL

EDUCATION
Riverside State University — B.S. Computer Science, Minor in Statistics. Expected May 2028. GPA 3.7
Coursework: Data Structures, Algorithms, Databases, Software Engineering

EXPERIENCE
Student Web Developer, Riverside IT Services (Sep 2025 – Present)
- Built a room booking tool in JavaScript used by 2,000+ students each semester
- Improved page load time by 35% by optimizing images and caching
- Worked with a team of 4 using Git and weekly code reviews

PROJECTS
Campus Eats — Java, Spring Boot, MySQL
- Developed a REST API for ordering from campus dining halls
- Designed a MySQL schema with 8 tables and wrote integration tests

Grade Predictor — Python, Pandas
- Analyzed 5 years of anonymized course data to predict final grades

SKILLS
Java, Python, JavaScript, SQL, Git, HTML/CSS`;

function updateWordCount() {
  const words = resumeText.value.trim().split(/\s+/).filter(Boolean).length;
  document.getElementById("word-count").textContent = `${words} words`;
}

resumeText.addEventListener("input", updateWordCount);

document.getElementById("sample-btn").addEventListener("click", () => {
  resumeText.value = SAMPLE_RESUME;
  updateWordCount();
});

document.getElementById("resume-file").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 200_000) {
    toast("File is too large. Please use a .txt under 200 KB.", "error");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    resumeText.value = reader.result;
    updateWordCount();
    toast(`Loaded ${file.name}`);
  };
  reader.readAsText(file);
});

resumeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = resumeText.value.trim();
  if (text.split(/\s+/).length < 30) {
    toast("Please paste at least 30 words of your resume.", "error");
    resumeText.focus();
    return;
  }
  const role = document.getElementById("target-role").value;
  const button = document.getElementById("analyze-btn");
  button.disabled = true;
  button.innerHTML = '<span class="loading-dots">Analyzing</span>';
  results.innerHTML = `<div class="skeleton" style="height:140px"></div><div class="skeleton" style="height:220px;margin-top:16px"></div>`;

  try {
    const analysis = await API.analyzeResume(text, role);
    renderResults(analysis, role);
  } catch (err) {
    toast(err.message, "error");
    results.innerHTML = `<p class="empty">Something went wrong. Please try again.</p>`;
  } finally {
    button.disabled = false;
    button.textContent = "Analyze my resume";
  }
});

function renderResults(a, role) {
  const verdict = a.score >= 80 ? "Interview-ready" : a.score >= 60 ? "Almost there" : "Needs work";
  results.innerHTML = `
    <div class="result-stack">
      <div class="score-head">
        ${matchRing(a.score, "lg")}
        <div>
          <h2>${verdict}</h2>
          <p class="muted">Resume score for ${escapeHtml(role)} · ${a.wordCount} words</p>
        </div>
      </div>

      <div class="result-section">
        <h3>What&apos;s working</h3>
        <ul class="feedback-list">
          ${a.strengths.length ? a.strengths.map((s) => `<li class="good">${icon("check", 16)}<span>${escapeHtml(s)}</span></li>`).join("") : '<li class="muted">Keep going — strengths will show up as you improve.</li>'}
        </ul>
      </div>

      <div class="result-section">
        <h3>Suggested improvements</h3>
        <ul class="feedback-list">
          ${a.improvements.length ? a.improvements.map((s) => `<li class="improve">${icon("spark", 16)}<span>${escapeHtml(s)}</span></li>`).join("") : '<li class="muted">No major issues found.</li>'}
        </ul>
      </div>

      <div class="result-section">
        <h3>Keywords</h3>
        <div class="tags">
          ${a.foundKeywords.map((k) => `<span class="tag matched">${icon("check", 12)}${escapeHtml(k)}</span>`).join("")}
          ${a.missingKeywords.map((k) => `<span class="tag missing">${escapeHtml(k)}</span>`).join("")}
        </div>
        <p class="muted" style="font-size:13px;margin-top:8px">Blue = found in your resume. Amber = commonly requested but missing. Only add skills you actually have.</p>
      </div>

      <a href="internships.html" class="btn btn-secondary">See internships that match</a>
    </div>`;
}
