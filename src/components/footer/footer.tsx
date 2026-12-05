function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <a className="logo" href="/" aria-label="Six Cities - go to main page">
          <img className="logo__mark" src="/img/logo.svg" width="32" height="32" alt="" />
          <span className="logo__text">
            six<span>cities</span>
          </span>
        </a>
        <p>Учебный проект</p>
      </div>
    </footer>
  );
}

export default Footer;
