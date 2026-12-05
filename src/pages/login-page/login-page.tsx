import {Link} from 'react-router';
import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import {AppRoute, DEFAULT_CITY, PAGE_TITLE_PREFIX} from '../../const';
import '../../styles/pages/login.css';

interface LoginPageProps {
  city?: string;
}

function LoginPage({city = DEFAULT_CITY}: LoginPageProps) {
  return (
    <div className="page">
      <title>{`${PAGE_TITLE_PREFIX} - Login`}</title>
      <meta name="description" content="Sign in to Six Cities" />

      <Header isLoginPage />

      <main className="page__main">
        <div className="container login">
          <section className="login__panel" aria-labelledby="login-title">
            <h1 className="login__title" id="login-title">
              Sign in
            </h1>

            <form className="login__form" action="#" method="post" noValidate>
              <div className="login__group">
                <label className="login__label" htmlFor="login-email">
                  E-mail
                </label>
                <input
                  className="field"
                  id="login-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="login__group">
                <label className="login__label" htmlFor="login-password">
                  Password
                </label>
                <input
                  className="field"
                  id="login-password"
                  type="password"
                  name="password"
                  placeholder="Password"
                  autoComplete="current-password"
                  aria-describedby="login-password-hint"
                  required
                />
                <p className="login__hint" id="login-password-hint">
                  Password must contain at least one letter and one digit
                </p>
              </div>

              <button className="button login__submit" type="submit">
                Sign in
              </button>
            </form>
          </section>

          <Link className="login__city" to={AppRoute.Main}>
            <img
              className="login__city-image"
              src="/img/offers/15.jpg"
              width="800"
              height="600"
              alt=""
            />
            <span className="login__city-text">
              <span className="login__city-caption">Explore</span>
              <span className="login__city-name">{city}</span>
            </span>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPage;
