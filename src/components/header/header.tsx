import type {AuthInfo} from '../../types';

interface HeaderProps {
  user?: AuthInfo | null;
  favoritesCount?: number;
  isLoginPage?: boolean;
}

function Header({user = null, favoritesCount = 0, isLoginPage = false}: HeaderProps) {
  return (
    <header className="header">
      <div className="container header__inner">
        <a className="logo" href="/" aria-label="Six Cities - go to main page">
          <img className="logo__mark" src="/img/logo.svg" width="32" height="32" alt="" />
          <span className="logo__text">
            six<span>cities</span>
          </span>
        </a>
        <nav className="user-nav" aria-label="User">
          {user ? (
            <>
              <a className="user-nav__link" href="/favorites">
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
              </a>
              <a className="user-nav__link user-nav__link--signout" href="/">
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
              </a>
            </>
          ) : (
            <a
              className="user-nav__link"
              href="/login"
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
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
