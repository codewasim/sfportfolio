const { useState, useEffect } = React;

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("portfolio-theme");
      if (saved) return saved;
    } catch (e) {}
    return "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("portfolio-theme", theme); } catch (e) {}
  }, [theme]);

  const toggleTheme = () => setTheme(t => (t === "dark" ? "light" : "dark"));

  // Load: first check localStorage override, else fetch JSON
  const loadData = () => {
    setLoading(true);
    const override = window.ADMIN && window.ADMIN.loadOverride();
    if (override) {
      setData(override);
      setLoading(false);
      return;
    }
    fetch("./data/portfolio.json")
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch portfolio data");
        return res.json();
      })
      .then(d => { setData(d); setLoading(false); })
      .catch(err => { console.error(err); setError(err.message); setLoading(false); });
  };

  useEffect(() => { loadData(); }, []);

  if (loading) {
    return (
      <div className="loader">
        <div className="loader-spinner"></div>
        <p>Loading portfolio...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="loader">
        <p>⚠️ Could not load portfolio data.</p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Please run via Live Server (right-click index.html → Open with Live Server)
        </p>
      </div>
    );
  }

  return (
    <React.Fragment>
      <window.Navbar />
      <main>
        <window.About personal={data.personal} />
        <window.Experience experience={data.experience} />
        <window.Projects projects={data.projects} />
        <window.Skills skills={data.skills} />
        <window.Education education={data.education} />
        <window.Certifications certifications={data.certifications} />
      </main>
      <window.Footer name={data.personal.name} />
      <window.ThemeToggle theme={theme} toggleTheme={toggleTheme} />
      <window.AdminLauncher
        data={data}
        onSave={(updated) => setData(updated)}
        onReset={loadData}
      />
    </React.Fragment>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
