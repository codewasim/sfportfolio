function CertBadge({ badge, initials, name }) {
  const [errored, setErrored] = React.useState(false);
  const showImage = badge && !errored;

  return (
    <div className="cert-badge">
      {showImage ? (
        <img
          src={badge}
          alt={`${name} badge`}
          className="cert-badge-img"
          onError={() => setErrored(true)}
        />
      ) : (
        <div className="cert-badge-fallback">
          <div className="cert-badge-hex-outer"></div>
          <div className="cert-badge-hex-inner"></div>
          <span className="cert-badge-initials">{initials || "SF"}</span>
        </div>
      )}
      <span className="cert-badge-ribbon"></span>
    </div>
  );
}

function Certifications({ certifications }) {
  const SH = window.SectionHeading;

  return (
    <section className="section alt" id="certifications">
      <div className="container">
        <SH
          field="Certifications_List__c"
          subtitle="Validated expertise in Salesforce technologies and development practices."
        />
        <div className="certs-grid">
          {certifications.map((cert, i) => {
            const inner = (
              <React.Fragment>
                <CertBadge badge={cert.badge} initials={cert.initials} name={cert.name} />
                <h3 className="cert-name">{cert.name}</h3>
                {cert.issuer && <p className="cert-issuer">{cert.issuer}</p>}
                <span className="cert-year-pill">EARNED {cert.year}</span>
              </React.Fragment>
            );
            return cert.credentialUrl ? (
              <a
                key={i}
                className="cert-card fade-in"
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {inner}
              </a>
            ) : (
              <div key={i} className="cert-card fade-in">{inner}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

window.Certifications = Certifications;
