/*
 * JobTrack AI — API layer
 * -----------------------
 * Every page talks to the backend ONLY through the `API` object below.
 * Each method has two paths:
 *   1. Real:  calls your Spring Boot REST API (CONFIG.USE_MOCK_DATA = false)
 *   2. Mock:  uses sample data stored in the browser so the UI works offline
 *
 * Expected Spring Boot endpoints (all JSON, JWT in "Authorization: Bearer <token>"):
 *   POST   /auth/login                 { email, password }          -> { token, user }
 *   POST   /auth/register              { fullName, email, password, university, major } -> { token, user }
 *   GET    /users/me                                                -> user
 *   PUT    /users/me                   user                         -> user
 *   GET    /internships?query=&category=&mode=&location=           -> Internship[]
 *   GET    /internships/{id}                                        -> Internship
 *   GET    /internships/recommended                                 -> Internship[] (with matchScore)
 *   GET    /saved                                                   -> number[] (internship ids)
 *   POST   /saved/{internshipId}                                    -> 204
 *   DELETE /saved/{internshipId}                                    -> 204
 *   GET    /applications                                            -> Application[]
 *   POST   /applications               Application                  -> Application
 *   PUT    /applications/{id}          Application                  -> Application
 *   DELETE /applications/{id}                                       -> 204
 *   POST   /ai/resume-analysis         { resumeText, targetRole }   -> ResumeAnalysis
 */

/* ---------- Real HTTP helper ---------- */
async function request(path, options = {}) {
  const token = localStorage.getItem(CONFIG.TOKEN_KEY);
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(CONFIG.API_BASE_URL + path, { ...options, headers });

  if (response.status === 401) {
    Auth.logout();
    throw new Error("Your session expired. Please log in again.");
  }
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.message || message;
    } catch (_) {}
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

/* ---------- Mock database (browser only, for demo) ---------- */
const MockDB = {
  KEY: "jobtrack_mock_db",
  load() {
    const raw = localStorage.getItem(this.KEY);
    if (raw) return JSON.parse(raw);
    const fresh = {
      user: { ...SAMPLE_USER },
      applications: SAMPLE_APPLICATIONS.map((a) => ({ ...a })),
      saved: [...SAMPLE_SAVED_IDS],
      nextAppId: 100,
    };
    this.save(fresh);
    return fresh;
  },
  save(db) {
    localStorage.setItem(this.KEY, JSON.stringify(db));
  },
};

const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

/* "AI" match score: how many of the internship's skills the student has,
   plus a small bonus for preferred category and work mode. */
function computeMatchScore(user, internship) {
  const mine = user.skills.map((s) => s.toLowerCase());
  const matched = internship.skills.filter((s) => mine.includes(s.toLowerCase()));
  let score = 45 + Math.round((matched.length / internship.skills.length) * 45);
  if (user.interests.includes(internship.category)) score += 6;
  if (user.preferredMode === internship.mode || internship.mode === "Remote") score += 3;
  return { matchScore: Math.min(score, 99), matchedSkills: matched };
}

function withMatch(user, internship) {
  return { ...internship, ...computeMatchScore(user, internship) };
}

/* ---------- Public API used by the pages ---------- */
const API = {
  /* Auth */
  async login(email, password) {
    return request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });
},

  async register(data) {
    return request("/auth/register", {
        method: "POST",
        body: JSON.stringify(data)
    });
},

  /* Profile */
  async getProfile() {
    if (!CONFIG.USE_MOCK_DATA) return request("/users/me");
    await wait(100);
    return MockDB.load().user;
  },

  async updateProfile(user) {
    if (!CONFIG.USE_MOCK_DATA) return request("/users/me", { method: "PUT", body: JSON.stringify(user) });
    await wait();
    const db = MockDB.load();
    db.user = { ...db.user, ...user };
    MockDB.save(db);
    return db.user;
  },

  /* Internships */
  async getInternships(filters = {}) {
    if (!CONFIG.USE_MOCK_DATA) {
      const params = new URLSearchParams(filters).toString();
      return request(`/internships?${params}`);
    }
    await wait(150);
    const user = MockDB.load().user;
    const q = (filters.query || "").toLowerCase();
    return SAMPLE_INTERNSHIPS.filter((job) => {
      const text = `${job.title} ${job.company} ${job.skills.join(" ")} ${job.location}`.toLowerCase();
      if (q && !text.includes(q)) return false;
      if (filters.category && job.category !== filters.category) return false;
      if (filters.mode && job.mode !== filters.mode) return false;
      return true;
    }).map((job) => withMatch(user, job));
  },

  async getInternship(id) {
    if (!CONFIG.USE_MOCK_DATA) return request(`/internships/${id}`);
    await wait(100);
    const job = SAMPLE_INTERNSHIPS.find((j) => j.id === Number(id));
    if (!job) throw new Error("Internship not found.");
    return withMatch(MockDB.load().user, job);
  },

  async getRecommended(limit = 3) {
    if (!CONFIG.USE_MOCK_DATA) return request(`/internships/recommended?limit=${limit}`);
    const all = await this.getInternships();
    return all.sort((a, b) => b.matchScore - a.matchScore).slice(0, limit);
  },

  /* Saved internships */
  async getSaved() {
    if (!CONFIG.USE_MOCK_DATA) return request("/saved");
    return MockDB.load().saved;
  },

  async toggleSaved(internshipId, shouldSave) {
    if (!CONFIG.USE_MOCK_DATA) {
      return request(`/saved/${internshipId}`, { method: shouldSave ? "POST" : "DELETE" });
    }
    const db = MockDB.load();
    db.saved = db.saved.filter((id) => id !== internshipId);
    if (shouldSave) db.saved.push(internshipId);
    MockDB.save(db);
    return null;
  },

  /* Applications */
  async getApplications() {
    if (!CONFIG.USE_MOCK_DATA) return request("/applications");
    await wait(100);
    return MockDB.load().applications;
  },

  async createApplication(app) {
    if (!CONFIG.USE_MOCK_DATA) return request("/applications", { method: "POST", body: JSON.stringify(app) });
    await wait();
    const db = MockDB.load();
    const created = { id: db.nextAppId++, nextStep: "", notes: "", ...app };
    db.applications.push(created);
    MockDB.save(db);
    return created;
  },

  async updateApplication(id, changes) {
    if (!CONFIG.USE_MOCK_DATA) {
      return request(`/applications/${id}`, { method: "PUT", body: JSON.stringify(changes) });
    }
    const db = MockDB.load();
    const app = db.applications.find((a) => a.id === id);
    if (!app) throw new Error("Application not found.");
    Object.assign(app, changes);
    if (changes.status === "APPLIED" && !app.appliedDate) app.appliedDate = todayISO();
    MockDB.save(db);
    return app;
  },

  async deleteApplication(id) {
    if (!CONFIG.USE_MOCK_DATA) return request(`/applications/${id}`, { method: "DELETE" });
    const db = MockDB.load();
    db.applications = db.applications.filter((a) => a.id !== id);
    MockDB.save(db);
    return null;
  },

  /* AI resume analysis */
  async analyzeResume(resumeText, targetRole) {
    if (!CONFIG.USE_MOCK_DATA) {
      return request("/ai/resume-analysis", { method: "POST", body: JSON.stringify({ resumeText, targetRole }) });
    }
    await wait(1200);
    return mockResumeAnalysis(resumeText, targetRole);
  },
};

/* ---------- Mock resume analyzer (simple keyword rules) ---------- */
const ROLE_KEYWORDS = {
  "Software Engineering": ["java", "python", "javascript", "git", "sql", "rest", "api", "testing", "data structures", "algorithms", "spring"],
  "Data Science": ["python", "sql", "pandas", "statistics", "machine learning", "visualization", "regression", "tableau", "numpy", "excel"],
  "Product Design": ["figma", "user research", "prototyping", "wireframes", "usability", "accessibility", "design system", "interviews"],
  "Marketing": ["campaign", "seo", "analytics", "content", "social media", "a/b", "excel", "brand", "email"],
  "Finance": ["excel", "financial modeling", "valuation", "accounting", "powerpoint", "analysis", "dcf", "forecast"],
};

function mockResumeAnalysis(text, role) {
  const lower = text.toLowerCase();
  const keywords = ROLE_KEYWORDS[role] || ROLE_KEYWORDS["Software Engineering"];
  const found = keywords.filter((k) => lower.includes(k));
  const missing = keywords.filter((k) => !lower.includes(k));

  const sections = ["education", "experience", "projects", "skills"];
  const presentSections = sections.filter((s) => lower.includes(s));
  const actionVerbs = ["built", "led", "designed", "developed", "created", "improved", "launched", "analyzed", "implemented", "managed"];
  const verbsUsed = actionVerbs.filter((v) => lower.includes(v));
  const numbers = (text.match(/\d+%|\$\d[\d,]*|\d[\d,]*\+?\s?(users|students|people|hours|projects|customers|tables|years|members)/gi) || []).length;
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  const keywordScore = (found.length / keywords.length) * 40;
  const sectionScore = (presentSections.length / sections.length) * 25;
  const verbScore = Math.min(verbsUsed.length / 5, 1) * 15;
  const impactScore = Math.min(numbers / 3, 1) * 15;
  const lengthScore = wordCount >= 150 && wordCount <= 700 ? 5 : 2;
  const score = Math.round(keywordScore + sectionScore + verbScore + impactScore + lengthScore);

  const strengths = [];
  const improvements = [];

  if (found.length >= keywords.length / 2) strengths.push(`Covers ${found.length} key ${role} skills recruiters search for.`);
  else improvements.push(`Only ${found.length} of ${keywords.length} common ${role} keywords appear. Add the ones you genuinely have.`);

  if (presentSections.length === sections.length) strengths.push("Has all four core sections: Education, Experience, Projects and Skills.");
  else improvements.push(`Add missing section(s): ${sections.filter((s) => !presentSections.includes(s)).map(capitalize).join(", ")}.`);

  if (verbsUsed.length >= 4) strengths.push("Bullets start with strong action verbs.");
  else improvements.push('Start bullets with action verbs like "Built", "Led" or "Improved".');

  if (numbers >= 3) strengths.push("Uses numbers to show impact.");
  else improvements.push('Quantify results, e.g. "Cut page load time by 40%" or "Tutored 30+ students".');

  if (wordCount < 150) improvements.push(`Resume is short (${wordCount} words). Aim for 300–600 words on one page.`);
  if (wordCount > 700) improvements.push(`Resume is long (${wordCount} words). Trim to one page for internships.`);

  return { score, wordCount, strengths, improvements, foundKeywords: found, missingKeywords: missing };
}

/* ---------- Session helpers ---------- */
const Auth = {
  save({ token, user }) {
    localStorage.setItem(CONFIG.TOKEN_KEY, token);
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
  },
  user() {
    const raw = localStorage.getItem(CONFIG.USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  isLoggedIn() {
    return Boolean(localStorage.getItem(CONFIG.TOKEN_KEY));
  },
  logout() {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.USER_KEY);
    window.location.href = "login.html";
  },
};
