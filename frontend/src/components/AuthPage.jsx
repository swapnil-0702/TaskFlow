import { useState } from "react";
import { apiUrl } from "../api";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EyeIcon({ hidden }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {hidden ? <><path d="m3 3 18 18" /><path d="M10.6 10.7a2 2 0 0 0 2.7 2.7" /><path d="M9.9 4.2A10.9 10.9 0 0 1 12 4c5.5 0 9.3 5.1 10 8-.3 1.1-1.1 2.8-2.5 4.3M6.6 6.6C4.4 8.1 2.6 10.7 2 12c.7 2.9 4.5 8 10 8 1.5 0 2.9-.4 4.1-1" /></> : <><path d="M2 12s3.6-8 10-8 10 8 10 8-3.6 8-10 8S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
    </svg>
  );
}

function getResponseMessage(response, payload, isRegister) {
  if (typeof payload?.message === "string") return payload.message;
  if (response.status === 401) return "Your email or password is incorrect.";
  if (response.status === 409) return "An account with this email already exists.";
  if (response.status === 404) return "Authentication is not available yet. Connect your Express API at POST /api/auth/" + (isRegister ? "register." : "login.");
  return isRegister ? "We couldn't create your account. Please try again." : "We couldn't sign you in. Please try again.";
}

function AuthPage({ mode, onModeChange, onSuccess }) {
  const isRegister = mode === "register";
  const [errors, setErrors] = useState({});
  const [submissionError, setSubmissionError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  const clearFieldError = (field) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmissionError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const nextErrors = {};

    if (isRegister && String(data.get("name") ?? "").trim().length < 2) {
      nextErrors.name = "Enter your full name.";
    }
    if (!email) {
      nextErrors.email = "Enter your email address.";
    } else if (!emailPattern.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Enter your password.";
    } else if (password.length < 8) {
      nextErrors.password = "Your password must be at least 8 characters.";
    }
    if (isRegister && password !== String(data.get("confirmPassword") ?? "")) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setSubmissionError("");
      return;
    }

    setErrors({});
    setSubmissionError("");
    setNotice("");
    setLoading(true);

    const endpoint = apiUrl("/api/auth/" + (isRegister ? "register" : "login"));
    const rememberMe = data.get("rememberMe") === "on";
    const body = isRegister
      ? { name: String(data.get("name")).trim(), email, password }
      : { email, password };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
      });
      const contentType = response.headers.get("content-type") ?? "";
      const isJsonResponse = contentType.includes("application/json");
      const payload = isJsonResponse ? await response.json() : null;

      if (!response.ok || payload?.success === false || payload?.authenticated === false) {
        setSubmissionError(getResponseMessage(response, payload, isRegister));
        return;
      }
      if (!isJsonResponse) {
        setSubmissionError("Authentication service returned an unexpected response. Ensure the Express endpoint returns JSON.");
        return;
      }
      if (typeof payload?.token !== "string" || !payload.user) {
        setSubmissionError("Authentication service returned an incomplete response. Please try again.");
        return;
      }

      onSuccess({ token: payload.token, user: payload.user, rememberMe });
    } catch (requestError) {
      setSubmissionError(requestError instanceof TypeError
        ? "Unable to reach the authentication service. Check your connection and try again."
        : "Something went wrong while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setErrors({});
    setSubmissionError("");
    setNotice("");
    setPasswordVisible(false);
    setConfirmPasswordVisible(false);
    onModeChange(isRegister ? "login" : "register");
  };

  return (
    <main className="auth-page">
      <div className="auth-stack">
        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-logo" aria-label="TaskFlow">
            <span className="brand-mark">T</span><span>TaskFlow<span className="brand-period">.</span></span>
          </div>

          <header className="auth-header">
            <h1 id="auth-title">{isRegister ? "Create your account" : "Welcome back"}</h1>
            <p>{isRegister ? "Start bringing calm and clarity to your work." : "Sign in to continue to your workspace."}</p>
          </header>

          <form noValidate onSubmit={handleSubmit}>
            {isRegister && <label className="form-field">
              Full name
              <input name="name" type="text" placeholder="Alex Morgan" autoComplete="name" onChange={() => clearFieldError("name")} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
              {errors.name && <span className="field-error" id="name-error">{errors.name}</span>}
            </label>}

            <label className="form-field">
              Email address
              <input name="email" type="email" placeholder="you@example.com" autoComplete="email" onChange={() => clearFieldError("email")} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
              {errors.email && <span className="field-error" id="email-error">{errors.email}</span>}
            </label>

            <label className="form-field">
              Password
              <span className="password-input">
                <input name="password" type={passwordVisible ? "text" : "password"} placeholder="Enter your password" autoComplete={isRegister ? "new-password" : "current-password"} onChange={() => clearFieldError("password")} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : undefined} />
                <button className="password-toggle" type="button" aria-label={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible((visible) => !visible)}><EyeIcon hidden={passwordVisible} /></button>
              </span>
              {errors.password && <span className="field-error" id="password-error">{errors.password}</span>}
            </label>

            {isRegister && <label className="form-field">
              Confirm password
              <span className="password-input">
                <input name="confirmPassword" type={confirmPasswordVisible ? "text" : "password"} placeholder="Re-enter your password" autoComplete="new-password" onChange={() => clearFieldError("confirmPassword")} aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? "confirm-password-error" : undefined} />
                <button className="password-toggle" type="button" aria-label={confirmPasswordVisible ? "Hide password" : "Show password"} onClick={() => setConfirmPasswordVisible((visible) => !visible)}><EyeIcon hidden={confirmPasswordVisible} /></button>
              </span>
              {errors.confirmPassword && <span className="field-error" id="confirm-password-error">{errors.confirmPassword}</span>}
            </label>}

            {!isRegister && <div className="auth-options">
              <label className="remember-me"><input name="rememberMe" type="checkbox" /><span>Remember me</span></label>
              <button className="forgot-link" type="button" onClick={() => { setNotice("Password reset will be available when the authentication service is connected."); setSubmissionError(""); }}>Forgot password?</button>
            </div>}

            {submissionError && <p className="form-error" role="alert">{submissionError}</p>}
            {notice && <p className="auth-notice" role="status">{notice}</p>}

            <button className="primary-button auth-submit" type="submit" disabled={loading}>
              {loading ? (isRegister ? "Creating account…" : "Signing in…") : (isRegister ? "Create account" : "Sign In")}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to TaskFlow?"}{" "}
            <button type="button" onClick={switchMode}>{isRegister ? "Sign in" : "Create an account"}</button>
          </p>
        </section>
        <p className="auth-footnote">© 2026 TaskFlow · Focus on what matters.</p>
      </div>
    </main>
  );
}

export default AuthPage;
