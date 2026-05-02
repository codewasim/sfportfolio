function About({ personal }) {
  const SH = window.SectionHeading;

  return (
    <section className="section" id="about">
      <div className="container">
        <SH field="About_Me__c" />
        <div className="about-grid">
          <div className="about-photo-wrap fade-in">
            <div className="about-photo">
              <img src={personal.photo} alt={personal.name} />
            </div>
            <h3 className="about-name">{personal.name}</h3>
            <p className="about-role">{personal.title}</p>

            <div className="about-contact-card">
              {personal.phone && (
                <a className="contact-row" href={`tel:${personal.phone}`}>
                  <span className="contact-row-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
                  </span>
                  <span className="contact-row-text">{personal.phone}</span>
                </a>
              )}
              {personal.email && (
                <a className="contact-row" href={`mailto:${personal.email}`}>
                  <span className="contact-row-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                  </span>
                  <span className="contact-row-text">{personal.email}</span>
                </a>
              )}
              {personal.linkedin && (
                <a className="contact-row" href={personal.linkedin} target="_blank" rel="noopener noreferrer">
                  <span className="contact-row-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                  </span>
                  <span className="contact-row-text">{personal.linkedinDisplay || "LinkedIn"}</span>
                </a>
              )}
              {personal.trailhead && (
                <a className="contact-row" href={personal.trailhead} target="_blank" rel="noopener noreferrer">
                  <span className="contact-row-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.18L19.82 8 12 11.82 4.18 8 12 4.18zM4 9.45l7 3.5v7.4l-7-3.5v-7.4zm9 10.9v-7.4l7-3.5v7.4l-7 3.5z"/></svg>
                  </span>
                  <span className="contact-row-text">{personal.trailheadDisplay || "Trailhead"}</span>
                </a>
              )}
              {personal.github && (
                <a className="contact-row" href={personal.github} target="_blank" rel="noopener noreferrer">
                  <span className="contact-row-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
                  </span>
                  <span className="contact-row-text">{personal.githubDisplay || "GitHub"}</span>
                </a>
              )}
              {personal.location && (
                <div className="contact-row">
                  <span className="contact-row-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  </span>
                  <span className="contact-row-text">{personal.location}</span>
                </div>
              )}
            </div>
          </div>

          <div className="about-content fade-in">
            <span className="about-tagline">Available for new opportunities</span>
            <div className="about-summary">
              {(Array.isArray(personal.summary) ? personal.summary : [personal.summary]).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="about-cta">
              <a href="#projects" className="btn btn-primary">
                View My Work
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </a>
              {personal.resume && (
                <a href={personal.resume} className="btn btn-outline" target="_blank" rel="noopener noreferrer">
                  Resume
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

window.About = About;
