function Projects({ projects }) {
  const SH = window.SectionHeading;

  return (
    <section className="section" id="projects">
      <div className="container">
        <SH field="Project_Experience__c" subtitle="Professional projects and solutions developed during my tenure at various companies, showcasing enterprise-level development expertise." />
        {projects.map((p, i) => (
          <div className="card fade-in" key={i}>
            <div className="card-header">
              <div className="card-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
                </svg>
              </div>
              <div className="card-header-text">
                <div className="card-title">{p.name}</div>
                {p.role && <div className="card-subtitle">{p.role}</div>}
                <div className="card-meta">
                  {p.company && (
                    <span className="card-meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M9 12h.01M9 15h.01M9 18h.01M15 9h.01M15 12h.01M15 15h.01M15 18h.01"/></svg>
                      {p.company}
                    </span>
                  )}
                  {p.duration && (
                    <span className="card-meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      {p.duration}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {p.description && <p className="card-description">{p.description}</p>}

            {p.tech && p.tech.length > 0 && (
              <div className="card-tech">
                {p.tech.map((t, j) => <span key={j} className="tech-pill">{t}</span>)}
              </div>
            )}

            {p.achievements && p.achievements.length > 0 && (
              <div className="card-list-section">
                <div className="card-list-heading achievements">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/>
                  </svg>
                  Key Achievements
                </div>
                <ul className="card-list achievements">
                  {p.achievements.map((a, j) => <li key={j}>{a}</li>)}
                </ul>
              </div>
            )}

            {p.challenges && p.challenges.length > 0 && (
              <React.Fragment>
                <hr className="card-divider" />
                <div className="card-list-section">
                  <div className="card-list-heading challenges">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                      <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                    Challenges Overcome
                  </div>
                  <ul className="card-list challenges">
                    {p.challenges.map((c, j) => <li key={j}>{c}</li>)}
                  </ul>
                </div>
              </React.Fragment>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

window.Projects = Projects;
