import {Link} from 'react-router';
import {AppRoute} from '../../const';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <Link className="logo" to={AppRoute.Main} aria-label="Six Cities - go to main page">
          <img className="logo__mark" src="/img/logo.svg" width="32" height="32" alt="" />
          <span className="logo__text">
            six<span>cities</span>
          </span>
        </Link>
        <p>Учебный проект</p>
      </div>
    </footer>
  );
}

export default Footer;
