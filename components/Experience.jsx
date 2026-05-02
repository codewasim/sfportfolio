function Experience({ experience }) {
  const SH = window.SectionHeading;

  return (
    <section className="section alt" id="experience">
      <div className="container">
        <SH field="Professional_Experience__c" subtitle="My career journey building Salesforce solutions across companies." />
        {experience.map((exp, i) => (
          <div className="card fade-in" key={i}>
            <div className="card-header">
              <div className="card-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                  <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>
                </svg>
              </div>
              <div className="card-header-text">
                <div className="card-title">{exp.company}</div>
                <div className="card-subtitle">{exp.role}</div>
                <div className="card-meta">
                  <span className="card-meta-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    {exp.duration}
                  </span>
                  {exp.location && (
                    <span className="card-meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      {exp.location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {exp.description && <p className="card-description">{exp.description}</p>}

            {exp.responsibilities && exp.responsibilities.length > 0 && (
              <div className="card-list-section">
                <div className="card-list-heading">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--sf-blue)' }}>
                    <polyline points="9 11 12 14 22 4"/>
                    <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                  </svg>
                  Key Responsibilities
                </div>
                <ul className="card-list">
                  {exp.responsibilities.map((r, j) => <li key={j}>{r}</li>)}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

window.Experience = Experience;
