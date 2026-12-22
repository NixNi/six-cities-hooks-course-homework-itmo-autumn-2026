import {useState} from 'react';
import type {ChangeEvent, SubmitEvent} from 'react';
import {Link, Navigate} from 'react-router';
import Footer from '../../components/footer/footer';
import Header from '../../components/header/header';
import {
  AppRoute,
  AuthorizationStatus,
  CITIES,
  PAGE_TITLE_PREFIX,
  RequestStatus,
} from '../../const';
import type {CityName} from '../../const';
import {loginAction} from '../../store/api-actions';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {changeCity} from '../../store/offers-slice';
import {
  selectAuthorizationStatus,
  selectLoginError,
  selectLoginStatus,
} from '../../store/selectors';
import {clearLoginError} from '../../store/user-slice';
import '../../styles/pages/login.css';

interface LoginPageProps {
  city?: CityName;
}

const PASSWORD_LETTER_REGEX = /[a-zA-Z]/;
const PASSWORD_DIGIT_REGEX = /\d/;

function pickRandomCity(): CityName {
  const randomIndex = Math.floor(Math.random() * CITIES.length);
  return CITIES[randomIndex];
}

function LoginPage({city}: LoginPageProps) {
  const dispatch = useAppDispatch();
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const loginStatus = useAppSelector(selectLoginStatus);
  const serverError = useAppSelector(selectLoginError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [randomCity] = useState<CityName>(() => city ?? pickRandomCity());

  if (authorizationStatus === AuthorizationStatus.Auth) {
    return <Navigate to={AppRoute.Main} replace />;
  }

  const isSubmitting = loginStatus === RequestStatus.Loading;
  const displayedError = validationError ?? serverError;
  const targetCity = city ?? randomCity;

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    if (validationError !== null) {
      setValidationError(null);
    }
    if (serverError !== null) {
      dispatch(clearLoginError());
    }
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    if (validationError !== null) {
      setValidationError(null);
    }
    if (serverError !== null) {
      dispatch(clearLoginError());
    }
  };

  const handleFormSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    if (trimmedEmail.length === 0 || !trimmedEmail.includes('@')) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    if (!PASSWORD_LETTER_REGEX.test(password) || !PASSWORD_DIGIT_REGEX.test(password)) {
      setValidationError('Password must contain at least one letter and one digit.');
      return;
    }

    setValidationError(null);
    void dispatch(loginAction({email: trimmedEmail, password}));
  };

  const handleCityLinkClick = () => {
    dispatch(changeCity(targetCity));
  };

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

            <form
              className="login__form"
              action="#"
              method="post"
              noValidate
              onSubmit={handleFormSubmit}
            >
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
                  value={email}
                  disabled={isSubmitting}
                  onChange={handleEmailChange}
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
                  value={password}
                  disabled={isSubmitting}
                  onChange={handlePasswordChange}
                  required
                />
                <p className="login__hint" id="login-password-hint">
                  Password must contain at least one letter and one digit
                </p>
              </div>

              {displayedError && (
                <p className="form-error" role="alert">
                  {displayedError}
                </p>
              )}

              <button
                className="button login__submit"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </section>

          <Link className="login__city" to={AppRoute.Main} onClick={handleCityLinkClick}>
            <img
              className="login__city-image"
              src="/img/offers/15.jpg"
              width="800"
              height="600"
              alt=""
            />
            <span className="login__city-text">
              <span className="login__city-caption">Explore</span>
              <span className="login__city-name">{targetCity}</span>
            </span>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPage;
