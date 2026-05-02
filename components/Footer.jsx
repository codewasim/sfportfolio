function Footer({ name }) {
  return (
    <footer className="footer">
      <div className="container">
        <p>&copy; {new Date().getFullYear()} {name}. Built with React &amp; Salesforce inspiration.</p>
      </div>
    </footer>
  );
}

window.Footer = Footer;
