/* ═══════════════════════════════════════════════════════
   AdminPanel — client-side content editor
   Login → edit JSON → live preview → export updated file
   ═══════════════════════════════════════════════════════ */

const ADMIN = (() => {
  const STORAGE_KEY = "portfolio-data";
  const PASSWORD_KEY = "portfolio-admin-pwd";
  const SESSION_KEY = "portfolio-admin-session";
  const GOOGLE_CFG_KEY = "portfolio-google-cfg"; // { clientId, allowedEmails: [] }
  const GOOGLE_USER_KEY = "portfolio-google-user"; // signed-in user email (session)
  const DEFAULT_PASSWORD = "admin123";

  // Decode JWT payload (no verification — Google's iframe handles that;
  // for true verification you'd POST id_token to a backend)
  function decodeJwt(token) {
    try {
      const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(atob(base64).split("").map(
        (c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)
      ).join(""));
      return JSON.parse(json);
    } catch (e) { return null; }
  }

  function getGoogleConfig() {
    try {
      const raw = localStorage.getItem(GOOGLE_CFG_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { clientId: "", allowedEmails: [] };
  }

  function setGoogleConfig(cfg) {
    try { localStorage.setItem(GOOGLE_CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  function getGoogleUser() {
    try { return sessionStorage.getItem(GOOGLE_USER_KEY) || ""; } catch (e) { return ""; }
  }

  function setGoogleUser(email) {
    try {
      if (email) sessionStorage.setItem(GOOGLE_USER_KEY, email);
      else sessionStorage.removeItem(GOOGLE_USER_KEY);
    } catch (e) {}
  }

  function isEmailAllowed(email) {
    const { allowedEmails } = getGoogleConfig();
    if (!allowedEmails || allowedEmails.length === 0) return false;
    return allowedEmails.map(e => e.toLowerCase().trim()).includes((email || "").toLowerCase().trim());
  }

  // Lightweight hash (DJB2) — obfuscation only, NOT real security
  // (anyone with browser access can change a static-site password)
  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return String(h);
  }

  function getStoredPasswordHash() {
    try { return localStorage.getItem(PASSWORD_KEY) || hash(DEFAULT_PASSWORD); }
    catch (e) { return hash(DEFAULT_PASSWORD); }
  }

  function verifyPassword(input) {
    return hash(input) === getStoredPasswordHash();
  }

  function setPassword(newPwd) {
    try { localStorage.setItem(PASSWORD_KEY, hash(newPwd)); } catch (e) {}
  }

  function loadOverride() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveOverride(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true; }
    catch (e) { return false; }
  }

  function clearOverride() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  function isLoggedIn() {
    try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch (e) { return false; }
  }

  function setLoggedIn(v) {
    try {
      if (v) sessionStorage.setItem(SESSION_KEY, "1");
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  return {
    verifyPassword, setPassword, loadOverride, saveOverride, clearOverride,
    isLoggedIn, setLoggedIn,
    decodeJwt, getGoogleConfig, setGoogleConfig, getGoogleUser, setGoogleUser, isEmailAllowed
  };
})();

window.ADMIN = ADMIN;

/* ─────────────── Reusable input components ─────────────── */
function TextField({ label, value, onChange, type = "text", placeholder, hint }) {
  return (
    <div className="field">
      <label className="field-label">{label}</label>
      <input
        className="field-input"
        type={type}
        value={value || ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}

function TextArea({ label, value, onChange, rows = 3, hint }) {
  return (
    <div className="field">
      <label className="field-label">{label}</label>
      <textarea
        className="field-textarea"
        rows={rows}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}

// Edit array of strings as multi-line textarea (1 per line)
function ListField({ label, value, onChange, hint = "One item per line" }) {
  const text = Array.isArray(value) ? value.join("\n") : "";
  return (
    <TextArea
      label={label}
      value={text}
      onChange={(v) => onChange(v.split("\n").map(s => s.trim()).filter(Boolean))}
      rows={4}
      hint={hint}
    />
  );
}

/* ─────────────── Login Screen ─────────────── */
function AdminLogin({ onLogin, onClose }) {
  const [pwd, setPwd] = React.useState("");
  const [err, setErr] = React.useState("");
  const [mode, setMode] = React.useState("google"); // "google" | "password"
  const googleBtnRef = React.useRef(null);
  const cfg = ADMIN.getGoogleConfig();
  const googleEnabled = !!(cfg.clientId && cfg.allowedEmails && cfg.allowedEmails.length);

  // Load Google Identity Services script once
  React.useEffect(() => {
    if (!googleEnabled || mode !== "google") return;
    const SRC = "https://accounts.google.com/gsi/client";
    const init = () => {
      if (!window.google || !window.google.accounts) return;
      try {
        window.google.accounts.id.initialize({
          client_id: cfg.clientId,
          callback: handleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        if (googleBtnRef.current) {
          googleBtnRef.current.innerHTML = "";
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            theme: document.documentElement.getAttribute("data-theme") === "dark" ? "filled_black" : "outline",
            size: "large",
            type: "standard",
            shape: "rectangular",
            text: "signin_with",
            logo_alignment: "left",
            width: 320,
          });
        }
      } catch (e) { setErr("Google Sign-In init failed"); }
    };

    if (document.querySelector(`script[src="${SRC}"]`)) {
      init();
    } else {
      const s = document.createElement("script");
      s.src = SRC; s.async = true; s.defer = true;
      s.onload = init;
      s.onerror = () => setErr("Failed to load Google Sign-In");
      document.head.appendChild(s);
    }
  }, [mode, googleEnabled, cfg.clientId]);

  const handleCredentialResponse = (resp) => {
    const payload = ADMIN.decodeJwt(resp.credential);
    if (!payload || !payload.email) {
      setErr("Could not read Google account");
      return;
    }
    if (!payload.email_verified) {
      setErr("Google account email is not verified");
      return;
    }
    if (!ADMIN.isEmailAllowed(payload.email)) {
      setErr(`${payload.email} is not authorized`);
      return;
    }
    ADMIN.setGoogleUser(payload.email);
    ADMIN.setLoggedIn(true);
    onLogin();
  };

  const submit = (e) => {
    e.preventDefault();
    if (ADMIN.verifyPassword(pwd)) {
      ADMIN.setLoggedIn(true);
      onLogin();
    } else {
      setErr("Incorrect password");
    }
  };

  return (
    <div className="admin-overlay" onClick={onClose}>
      <div className="admin-login" onClick={(e) => e.stopPropagation()}>
        <div className="admin-login-header">
          <div className="admin-login-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h2>Admin Login</h2>
          <p>Sign in to edit portfolio content</p>
        </div>

        {/* Mode tabs */}
        {googleEnabled && (
          <div style={{ display: "flex", gap: 4, marginBottom: 18, background: "var(--bg)", padding: 4, borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
            <button type="button" onClick={() => { setMode("google"); setErr(""); }}
              className="admin-tab" style={{
                flex: 1, borderBottom: "none", borderRadius: "calc(var(--radius) - 2px)",
                background: mode === "google" ? "var(--bg-card)" : "transparent",
                color: mode === "google" ? "var(--sf-blue)" : "var(--text-muted)",
                boxShadow: mode === "google" ? "var(--shadow)" : "none",
              }}>Google</button>
            <button type="button" onClick={() => { setMode("password"); setErr(""); }}
              className="admin-tab" style={{
                flex: 1, borderBottom: "none", borderRadius: "calc(var(--radius) - 2px)",
                background: mode === "password" ? "var(--bg-card)" : "transparent",
                color: mode === "password" ? "var(--sf-blue)" : "var(--text-muted)",
                boxShadow: mode === "password" ? "var(--shadow)" : "none",
              }}>Password</button>
          </div>
        )}

        {/* Google mode */}
        {googleEnabled && mode === "google" && (
          <div>
            <div ref={googleBtnRef} style={{ display: "flex", justifyContent: "center", minHeight: 44 }}></div>
            <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", textAlign: "center", marginTop: 14 }}>
              Only authorized Google accounts can sign in.
            </p>
          </div>
        )}

        {/* Password mode (or fallback if Google not configured) */}
        {(!googleEnabled || mode === "password") && (
          <form onSubmit={submit}>
            {!googleEnabled && (
              <div style={{ background: "var(--bg-icon)", color: "var(--sf-blue)", padding: "8px 12px", borderRadius: "var(--radius)", fontSize: "0.8rem", marginBottom: 14, border: "1px solid var(--border)" }}>
                💡 Configure Google Sign-In in <b>Settings → Google Auth</b> after login.
              </div>
            )}
            <div className="field" style={{ marginBottom: 16 }}>
              <label className="field-label">Password</label>
              <input
                className="field-input"
                type="password"
                value={pwd}
                autoFocus
                onChange={(e) => { setPwd(e.target.value); setErr(""); }}
                placeholder="Enter password"
              />
              <span className="field-hint">Default: admin123 (change after login)</span>
            </div>
            <button type="submit" className="admin-add-btn" style={{ width: "100%", justifyContent: "center", padding: "10px 14px" }}>
              Sign In
            </button>
          </form>
        )}

        {err && <div className="admin-error" style={{ marginTop: 14 }}>{err}</div>}

        <button type="button" className="admin-icon-btn" onClick={onClose}
          style={{ width: "100%", height: 38, marginTop: 14 }}>Cancel</button>
      </div>
    </div>
  );
}

/* ─────────────── Main Admin Panel ─────────────── */
function AdminPanel({ data, onSave, onReset, onClose }) {
  const [draft, setDraft] = React.useState(() => JSON.parse(JSON.stringify(data)));
  const [tab, setTab] = React.useState("personal");
  const [msg, setMsg] = React.useState(null); // {type, text}

  const flash = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 2400);
  };

  // Generic helpers ──────────────────────────────────────
  const set = (path, value) => {
    setDraft((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = path.split(".");
      let cur = next;
      for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]];
      cur[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const setArrayItem = (key, idx, field, value) => {
    setDraft((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      next[key][idx][field] = value;
      return next;
    });
  };

  const addItem = (key, template) => {
    setDraft((prev) => ({ ...prev, [key]: [...(prev[key] || []), JSON.parse(JSON.stringify(template))] }));
  };

  const removeItem = (key, idx) => {
    setDraft((prev) => ({ ...prev, [key]: prev[key].filter((_, i) => i !== idx) }));
  };

  // Actions ──────────────────────────────────────────────
  const handleSave = () => {
    if (ADMIN.saveOverride(draft)) {
      onSave(draft);
      flash("success", "✓ Changes saved & published live");
    } else {
      flash("error", "Failed to save (storage full?)");
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.json";
    a.click();
    URL.revokeObjectURL(url);
    flash("success", "✓ portfolio.json downloaded");
  };

  const handleReset = () => {
    if (!confirm("Discard all local edits and reload original portfolio.json?")) return;
    ADMIN.clearOverride();
    onReset();
    onClose();
  };

  const handleLogout = () => {
    ADMIN.setLoggedIn(false);
    ADMIN.setGoogleUser("");
    if (window.google && window.google.accounts && window.google.accounts.id) {
      try { window.google.accounts.id.disableAutoSelect(); } catch (e) {}
    }
    onClose();
  };

  const TABS = [
    { id: "personal",       label: "Personal" },
    { id: "experience",     label: "Experience" },
    { id: "projects",       label: "Projects" },
    { id: "personalProjects", label: "Personal Projects" },
    { id: "skills",         label: "Skills" },
    { id: "education",      label: "Education" },
    { id: "certifications", label: "Certifications" },
    { id: "settings",       label: "Settings" },
  ];

  return (
    <div className="admin-overlay" onClick={onClose}>
      <div className="admin-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="admin-header">
          <div className="admin-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            Edit Portfolio
            {ADMIN.getGoogleUser() && (
              <span style={{ fontSize: "0.75rem", fontWeight: 500, color: "var(--text-muted)", marginLeft: 8, padding: "3px 10px", background: "var(--bg-icon)", borderRadius: 999 }}>
                {ADMIN.getGoogleUser()}
              </span>
            )}
          </div>
          <div className="admin-actions">
            <button className="admin-icon-btn" title="Logout" onClick={handleLogout}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
            <button className="admin-icon-btn" title="Close" onClick={onClose}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {TABS.map(t => (
            <button key={t.id} className={`admin-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="admin-body">
          {tab === "personal"        && <PersonalTab data={draft} set={set} />}
          {tab === "experience"      && <ListTab dataKey="experience" items={draft.experience || []} set={setArrayItem} add={addItem} remove={removeItem}
                                          template={{ title: "", company: "", location: "", duration: "", responsibilities: [] }}
                                          renderItem={ExperienceItem} title="Work Experience" />}
          {tab === "projects"        && <ListTab dataKey="projects" items={draft.projects || []} set={setArrayItem} add={addItem} remove={removeItem}
                                          template={{ name: "", domain: "", role: "", duration: "", description: "", tech: [], responsibilities: [], achievements: [], challenges: [] }}
                                          renderItem={ProjectItem} title="Client Projects" />}
          {tab === "personalProjects" && <ListTab dataKey="personalProjects" items={draft.personalProjects || []} set={setArrayItem} add={addItem} remove={removeItem}
                                          template={{ name: "", description: "", tech: [], demo: "", code: "" }}
                                          renderItem={PersonalProjectItem} title="Personal Projects" />}
          {tab === "skills"          && <ListTab dataKey="skills" items={draft.skills || []} set={setArrayItem} add={addItem} remove={removeItem}
                                          template={{ category: "", icon: "code", items: [] }}
                                          renderItem={SkillItem} title="Skill Categories" />}
          {tab === "education"       && <ListTab dataKey="education" items={draft.education || []} set={setArrayItem} add={addItem} remove={removeItem}
                                          template={{ degree: "", institution: "", duration: "", grade: "" }}
                                          renderItem={EducationItem} title="Education" />}
          {tab === "certifications"  && <ListTab dataKey="certifications" items={draft.certifications || []} set={setArrayItem} add={addItem} remove={removeItem}
                                          template={{ name: "", issuer: "Salesforce", date: "", badge: "", initials: "" }}
                                          renderItem={CertItem} title="Certifications" />}
          {tab === "settings"        && <SettingsTab flash={flash} />}

          {msg && <div className={msg.type === "success" ? "admin-success" : "admin-error"}>{msg.text}</div>}
        </div>

        {/* Footer */}
        <div className="admin-footer">
          <div className="admin-footer-info">
            Edits save to <b>localStorage</b> &amp; reflect instantly. Click <b>Export</b> to download <b>portfolio.json</b>.
          </div>
          <div className="admin-footer-actions">
            <button className="admin-icon-btn" style={{ width: "auto", padding: "0 14px", height: 36 }} onClick={handleReset}>
              Reset
            </button>
            <button className="admin-icon-btn" style={{ width: "auto", padding: "0 14px", height: 36 }} onClick={handleExport}>
              Export JSON
            </button>
            <button className="admin-add-btn" onClick={handleSave}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
              </svg>
              Save & Publish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Personal tab ─────────────── */
function PersonalTab({ data, set }) {
  const p = data.personal || {};
  return (
    <React.Fragment>
      <div className="admin-section">
        <h3 className="admin-section-title">Identity</h3>
        <div className="admin-grid">
          <TextField label="Name" value={p.name} onChange={(v) => set("personal.name", v)} />
          <TextField label="Title" value={p.title} onChange={(v) => set("personal.title", v)} />
          <TextField label="Tagline" value={p.tagline} onChange={(v) => set("personal.tagline", v)} />
          <TextField label="Photo URL" value={p.photo} onChange={(v) => set("personal.photo", v)} />
          <TextField label="Location" value={p.location} onChange={(v) => set("personal.location", v)} />
          <TextField label="Years of Experience" value={p.experienceYears} onChange={(v) => set("personal.experienceYears", v)} />
        </div>
        <div className="admin-grid full" style={{ marginTop: 14 }}>
          <TextArea label="About / Summary" value={p.summary} onChange={(v) => set("personal.summary", v)} rows={5} />
        </div>
      </div>

      <div className="admin-section">
        <h3 className="admin-section-title">Contact</h3>
        <div className="admin-grid">
          <TextField label="Email" value={p.email} onChange={(v) => set("personal.email", v)} />
          <TextField label="Phone" value={p.phone} onChange={(v) => set("personal.phone", v)} />
          <TextField label="LinkedIn (username)" value={p.linkedin} onChange={(v) => set("personal.linkedin", v)} />
          <TextField label="GitHub (username)" value={p.github} onChange={(v) => set("personal.github", v)} />
          <TextField label="Trailhead (username)" value={p.trailhead} onChange={(v) => set("personal.trailhead", v)} />
          <TextField label="Resume URL" value={p.resume} onChange={(v) => set("personal.resume", v)} />
        </div>
      </div>
    </React.Fragment>
  );
}

/* ─────────────── Generic list tab wrapper ─────────────── */
function ListTab({ dataKey, items, set, add, remove, template, renderItem: Item, title }) {
  return (
    <div className="admin-section">
      <h3 className="admin-section-title">
        {title} <span style={{ fontWeight: 400, color: "var(--text-muted)", fontSize: "0.8rem" }}>({items.length})</span>
      </h3>
      {items.map((item, idx) => (
        <div className="admin-item" key={idx}>
          <div className="admin-item-header">
            <div className="admin-item-title">#{idx + 1} {item.name || item.title || item.degree || item.category || ""}</div>
            <button className="admin-remove-btn" title="Remove" onClick={() => remove(dataKey, idx)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
              </svg>
            </button>
          </div>
          <Item item={item} idx={idx} update={(field, val) => set(dataKey, idx, field, val)} />
        </div>
      ))}
      <button className="admin-add-btn" onClick={() => add(dataKey, template)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Add {title.replace(/s$/, "")}
      </button>
    </div>
  );
}

/* ─────────────── Item renderers ─────────────── */
function ExperienceItem({ item, update }) {
  return (
    <React.Fragment>
      <div className="admin-grid">
        <TextField label="Title" value={item.title} onChange={(v) => update("title", v)} />
        <TextField label="Company" value={item.company} onChange={(v) => update("company", v)} />
        <TextField label="Location" value={item.location} onChange={(v) => update("location", v)} />
        <TextField label="Duration" value={item.duration} onChange={(v) => update("duration", v)} />
      </div>
      <div className="admin-grid full" style={{ marginTop: 12 }}>
        <ListField label="Responsibilities" value={item.responsibilities} onChange={(v) => update("responsibilities", v)} />
      </div>
    </React.Fragment>
  );
}

function ProjectItem({ item, update }) {
  return (
    <React.Fragment>
      <div className="admin-grid">
        <TextField label="Project Name" value={item.name} onChange={(v) => update("name", v)} />
        <TextField label="Domain" value={item.domain} onChange={(v) => update("domain", v)} />
        <TextField label="Role" value={item.role} onChange={(v) => update("role", v)} />
        <TextField label="Duration" value={item.duration} onChange={(v) => update("duration", v)} />
      </div>
      <div className="admin-grid full" style={{ marginTop: 12 }}>
        <TextArea label="Description" value={item.description} onChange={(v) => update("description", v)} rows={3} />
        <ListField label="Tech Stack" value={item.tech} onChange={(v) => update("tech", v)} hint="One technology per line" />
        <ListField label="Achievements" value={item.achievements} onChange={(v) => update("achievements", v)} />
        <ListField label="Challenges" value={item.challenges} onChange={(v) => update("challenges", v)} />
      </div>
    </React.Fragment>
  );
}

function PersonalProjectItem({ item, update }) {
  return (
    <React.Fragment>
      <div className="admin-grid">
        <TextField label="Name" value={item.name} onChange={(v) => update("name", v)} />
        <TextField label="Demo URL" value={item.demo} onChange={(v) => update("demo", v)} />
        <TextField label="Code URL" value={item.code} onChange={(v) => update("code", v)} />
      </div>
      <div className="admin-grid full" style={{ marginTop: 12 }}>
        <TextArea label="Description" value={item.description} onChange={(v) => update("description", v)} rows={2} />
        <ListField label="Tech Stack" value={item.tech} onChange={(v) => update("tech", v)} />
      </div>
    </React.Fragment>
  );
}

function SkillItem({ item, update }) {
  return (
    <React.Fragment>
      <div className="admin-grid">
        <TextField label="Category" value={item.category} onChange={(v) => update("category", v)} />
        <TextField label="Icon" value={item.icon} onChange={(v) => update("icon", v)} hint="code | settings | link | tools | cloud" />
      </div>
      <div className="admin-grid full" style={{ marginTop: 12 }}>
        <ListField label="Skills" value={item.items} onChange={(v) => update("items", v)} />
      </div>
    </React.Fragment>
  );
}

function EducationItem({ item, update }) {
  return (
    <div className="admin-grid">
      <TextField label="Degree" value={item.degree} onChange={(v) => update("degree", v)} />
      <TextField label="Institution" value={item.institution} onChange={(v) => update("institution", v)} />
      <TextField label="Duration" value={item.duration} onChange={(v) => update("duration", v)} />
      <TextField label="Grade" value={item.grade} onChange={(v) => update("grade", v)} />
    </div>
  );
}

function CertItem({ item, update }) {
  return (
    <div className="admin-grid">
      <TextField label="Name" value={item.name} onChange={(v) => update("name", v)} />
      <TextField label="Issuer" value={item.issuer} onChange={(v) => update("issuer", v)} />
      <TextField label="Date" value={item.date} onChange={(v) => update("date", v)} />
      <TextField label="Badge Image URL" value={item.badge} onChange={(v) => update("badge", v)} />
      <TextField label="Initials (fallback)" value={item.initials} onChange={(v) => update("initials", v)} hint="Used if badge URL is missing" />
    </div>
  );
}

/* ─────────────── Settings tab ─────────────── */
function SettingsTab({ flash }) {
  const [cur, setCur] = React.useState("");
  const [next, setNext] = React.useState("");
  const [confirm, setConfirm] = React.useState("");

  const [gCfg, setGCfg] = React.useState(() => ADMIN.getGoogleConfig());

  const change = () => {
    if (!ADMIN.verifyPassword(cur)) return flash("error", "Current password is incorrect");
    if (next.length < 4) return flash("error", "New password must be at least 4 characters");
    if (next !== confirm) return flash("error", "Passwords do not match");
    ADMIN.setPassword(next);
    setCur(""); setNext(""); setConfirm("");
    flash("success", "✓ Password updated");
  };

  const saveGoogle = () => {
    const cleaned = {
      clientId: (gCfg.clientId || "").trim(),
      allowedEmails: (gCfg.allowedEmails || []).map(e => e.trim()).filter(Boolean),
    };
    ADMIN.setGoogleConfig(cleaned);
    setGCfg(cleaned);
    flash("success", "✓ Google Auth saved (reopen login to use)");
  };

  const disableGoogle = () => {
    if (!window.confirm("Disable Google Sign-In? This clears the Client ID and allowed emails.")) return;
    ADMIN.setGoogleConfig({ clientId: "", allowedEmails: [] });
    setGCfg({ clientId: "", allowedEmails: [] });
    flash("success", "Google Sign-In disabled");
  };

  return (
    <React.Fragment>
      <div className="admin-section">
        <h3 className="admin-section-title">
          <span>Google Sign-In</span>
          {gCfg.clientId && gCfg.allowedEmails && gCfg.allowedEmails.length > 0 && (
            <span style={{ fontSize: "0.72rem", color: "var(--sf-green)", fontWeight: 600 }}>● ENABLED</span>
          )}
        </h3>
        <div className="admin-grid full">
          <TextField
            label="Google OAuth Client ID"
            value={gCfg.clientId}
            onChange={(v) => setGCfg({ ...gCfg, clientId: v })}
            placeholder="xxxxx.apps.googleusercontent.com"
            hint="Get from Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client IDs (Web). Add your site origin to Authorized JavaScript origins."
          />
          <ListField
            label="Allowed Emails"
            value={gCfg.allowedEmails}
            onChange={(v) => setGCfg({ ...gCfg, allowedEmails: v })}
            hint="One email per line. Only these Google accounts can sign in."
          />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          <button className="admin-add-btn" onClick={saveGoogle}>Save Google Config</button>
          {gCfg.clientId && (
            <button className="admin-icon-btn" style={{ width: "auto", padding: "0 14px", height: 36 }} onClick={disableGoogle}>
              Disable
            </button>
          )}
        </div>
        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 12, lineHeight: 1.6 }}>
          <b>Setup:</b> 1) Visit <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">Google Cloud Console</a>,
          create an OAuth 2.0 Client (type: Web application). 2) Add your site URL (e.g. <code>http://127.0.0.1:5500</code> for Live Server,
          and your production domain) to <b>Authorized JavaScript origins</b>. 3) Copy the Client ID here. 4) Add the Gmail addresses
          allowed to edit. 5) Save and reopen the login.
        </p>
      </div>

      <div className="admin-section">
        <h3 className="admin-section-title">Change Password</h3>
        <div className="admin-grid">
          <TextField label="Current Password" type="password" value={cur} onChange={setCur} />
          <TextField label="New Password" type="password" value={next} onChange={setNext} />
          <TextField label="Confirm New Password" type="password" value={confirm} onChange={setConfirm} />
        </div>
        <button className="admin-add-btn" style={{ marginTop: 14 }} onClick={change}>Update Password</button>
      </div>

      <div className="admin-section">
        <h3 className="admin-section-title">About this Admin</h3>
        <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
          This is a <b>client-side editor</b> for a static site. Edits are stored in your browser's localStorage
          and reflect immediately. Use <b>Export JSON</b> to download <code>portfolio.json</code> and replace it in
          your repository so changes persist for all visitors.
        </p>
      </div>
    </React.Fragment>
  );
}

/* ─────────────── Floating launcher ─────────────── */
function AdminLauncher({ data, onSave, onReset }) {
  const [open, setOpen] = React.useState(false);
  const [authed, setAuthed] = React.useState(() => ADMIN.isLoggedIn());

  // Secret keyboard shortcut: Ctrl+Shift+E
  React.useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const close = () => setOpen(false);

  return (
    <React.Fragment>
      <button
        className={`admin-btn ${open ? "active" : ""}`}
        title="Edit portfolio (Ctrl+Shift+E)"
        onClick={() => setOpen(true)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      </button>

      {open && !authed && (
        <AdminLogin onLogin={() => setAuthed(true)} onClose={close} />
      )}
      {open && authed && (
        <AdminPanel
          data={data}
          onSave={onSave}
          onReset={onReset}
          onClose={close}
        />
      )}
    </React.Fragment>
  );
}

window.AdminLauncher = AdminLauncher;
