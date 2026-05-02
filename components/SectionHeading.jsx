/* Reusable section heading: "Section_Name__c" */
function SectionHeading({ field, subtitle }) {
  return (
    <React.Fragment>
      <div className="section-heading">
        <h2>{field}</h2>
        <div className="underline"></div>
      </div>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </React.Fragment>
  );
}

window.SectionHeading = SectionHeading;
