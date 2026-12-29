
/* Login / Sign up page */

const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

function showMode(mode) {
  const isLogin = mode === "login";

  tabLogin.setAttribute("aria-selected", String(isLogin));
  tabRegister.setAttribute("aria-selected", String(!isLogin));

  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;

  document.getElementById("auth-title").textContent =
    isLogin ? "Welcome back" : "Create your account";

  document.getElementById("auth-subtitle").textContent = isLogin
    ? "Log in to see your matches and applications."
    : "It takes less than a minute. Free for students.";
}

tabLogin.addEventListener("click", () => showMode("login"));
tabRegister.addEventListener("click", () => showMode("register"));

if (new URLSearchParams(location.search).get("mode") === "register") {
  showMode("register");
}

async function submitForm(form, errorEl, action) {
  errorEl.textContent = "";

  if (!form.checkValidity()) {
    const invalid = form.querySelector(":invalid");
    errorEl.textContent = `Please check "${invalid.labels[0].textContent}".`;
    invalid.focus();
    return;
  }

  const button = form.querySelector("button[type=submit]");
  const originalText = button.textContent;

  button.disabled = true;
  button.textContent = "Please wait…";

  try {
    const data = Object.fromEntries(new FormData(form));
    const session = await action(data);

    Auth.save(session);

    window.location.href = "dashboard.html";

  } catch (err) {
    errorEl.textContent = err.message || "Something went wrong.";
    button.disabled = false;
    button.textContent = originalText;
  }
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  submitForm(
    loginForm,
    document.getElementById("login-error"),
    (d) => API.login(d.email, d.password)
  );
});

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();

  submitForm(
    registerForm,
    document.getElementById("register-error"),
    (d) => API.register(d)
  );
});
