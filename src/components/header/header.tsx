import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {selectAuthorizationStatus, selectIsSigningOut, selectLogoutError, selectUser} from '@/store/selectors';
import {logout} from '@/store/auth-actions';
import {fetchOffers} from '@/store/action';
import {Link} from 'react-router-dom';
import {AppPath} from '@router/paths';

type HeaderProps = {
  favoritesCount?: number;
};

function Header({favoritesCount = 0}: HeaderProps) {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthorizationStatus);
  const user = useAppSelector(selectUser);
  const isSigningOut = useAppSelector(selectIsSigningOut);
  const logoutError = useAppSelector(selectLogoutError);

  async function handleSignOutClick() {
    const result = await dispatch(logout());

    if (logout.fulfilled.match(result) && result.payload) {
      void dispatch(fetchOffers());
    }
  }

  return (
    <header className="header">
      <div className="container">
        <div className="header__wrapper">
          <div className="header__left">
            <Link className="header__logo-link" to={AppPath.main}>
              <img className="header__logo" src="/img/logo.svg" alt="6 cities logo" width="81" height="41" />
            </Link>
          </div>
          {status !== 'unknown' && (
            <nav className="header__nav">
              <ul className="header__nav-list">
                {user ? (
                  <>
                    <li className="header__nav-item user">
                      <Link className="header__nav-link header__nav-link--profile" to={AppPath.favorites}>
                        <div className="header__avatar-wrapper user__avatar-wrapper">
                          <img src={user.avatarUrl} alt="" width="20" height="20" />
                        </div>
                        <span className="header__user-name user__name">{user.email}</span>
                        <span className="header__favorite-count">{favoritesCount}</span>
                      </Link>
                    </li>
                    <li className="header__nav-item">
                      <button className="header__nav-link button" type="button" onClick={() => void handleSignOutClick()} disabled={isSigningOut}>
                        <span className="header__signout">Sign out</span>
                      </button>
                    </li>
                  </>
                ) : (
                  <li className="header__nav-item user">
                    <Link className="header__nav-link header__nav-link--profile" to={AppPath.login}>
                      <div className="header__avatar-wrapper user__avatar-wrapper" />
                      <span className="header__login">Sign in</span>
                    </Link>
                  </li>
                )}
              </ul>
              {user && logoutError && <p role="alert">{logoutError}</p>}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
