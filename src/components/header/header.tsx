import type {MouseEvent} from 'react';
import {Link} from 'react-router';
import {AppRoute} from '../../const';
import {logoutAction} from '../../store/api-actions';
import {useAppDispatch, useAppSelector} from '../../store/hooks';
import {selectFavoritesCount, selectUser} from '../../store/selectors';
import OfflineBar from '../offline-bar/offline-bar';
import ToastError from '../toast-error/toast-error';

interface HeaderProps {
  isLoginPage?: boolean;
}

function Header({isLoginPage = false}: HeaderProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const favoritesCount = useAppSelector(selectFavoritesCount);

  const handleSignOutClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    void dispatch(logoutAction());
  };

  return (
    <>
      <OfflineBar />
      <header className="header">
        <div className="container header__inner">
          <Link className="logo" to={AppRoute.Main} aria-label="Six Cities - go to main page">
            <img className="logo__mark" src="/img/logo.svg" width="32" height="32" alt="" />
            <span className="logo__text">
              six<span>cities</span>
            </span>
          </Link>
          <nav className="user-nav" aria-label="User">
            {user ? (
              <>
                <Link className="user-nav__link" to={AppRoute.Favorites}>
                  <img
                    className="user-nav__avatar"
                    src={user.avatarUrl}
                    width="32"
                    height="32"
                    alt=""
                  />
                  <span className="user-nav__email">{user.email}</span>
                  {favoritesCount > 0 && (
                    <span
                      className="user-nav__count"
                      aria-label={`Favorites count: ${String(favoritesCount)}`}
                    >
                      {favoritesCount}
                    </span>
                  )}
                </Link>
                <Link
                  className="user-nav__link user-nav__link--signout"
                  to={AppRoute.Main}
                  onClick={handleSignOutClick}
                >
                  <span className="user-nav__label">Sign out</span>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 4H4v12h4M12 6l4 4-4 4M16 10H8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </>
            ) : (
              <Link
                className="user-nav__link"
                to={AppRoute.Login}
                aria-current={isLoginPage ? 'page' : undefined}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    d="M12 4h4v12h-4M8 6l-4 4 4 4M4 10h8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </header>
      <ToastError />
    </>
  );
}

export default Header;
