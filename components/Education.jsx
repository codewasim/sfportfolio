function Education({ education }) {
  const SH = window.SectionHeading;

  return (
    <section className="section" id="education">
      <div className="container">
        <SH field="Education_Background__c" subtitle="My academic foundation and qualifications." />
        {education.map((edu, i) => (
          <div className="education-card fade-in" key={i}>
            <div className="card-header">
              <div className="card-icon" style={{ background: 'rgba(100, 82, 233, 0.1)', color: '#6452E9' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </div>
              <div className="card-header-text">
                <div className="card-title">{edu.degree}{edu.field && <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}> — {edu.field}</span>}</div>
                <div className="card-subtitle" style={{ color: '#6452E9' }}>{edu.institution}</div>
                <div className="card-meta">
                  {edu.duration && (
                    <span className="card-meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      {edu.duration}
                    </span>
                  )}
                  {edu.location && (
                    <span className="card-meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      {edu.location}
                    </span>
                  )}
                  {edu.grade && (
                    <span className="card-tag" style={{ background: 'rgba(100, 82, 233, 0.1)', color: '#6452E9' }}>{edu.grade}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

window.Education = Education;
