import {Link, useLocation} from 'react-router-dom';
import {TestId} from '@/constants/test-id';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {
  selectAuthorizationStatus,
  selectFavoritesCount,
  selectFavoritesStatus,
  selectSessionError,
  selectIsSigningOut,
  selectLogoutError,
  selectUser,
} from '@/store/selectors';
import {fetchFavorites} from '@/store/favorite-actions';
import {checkAuth, logout} from '@/store/auth-actions';
import {fetchOffers} from '@/store/action';
import {AppPath} from '@router/paths';

function Header() {
  const {pathname} = useLocation();
  const sessionError = useAppSelector(selectSessionError);
  const favoritesStatus = useAppSelector(selectFavoritesStatus);
  const favoritesCount = useAppSelector(selectFavoritesCount);
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthorizationStatus);
  const user = useAppSelector(selectUser);
  const isSigningOut = useAppSelector(selectIsSigningOut);
  const logoutError = useAppSelector(selectLogoutError);

  function handleSessionRetryClick() {
    void dispatch(checkAuth());
  }

  function handleFavoritesRetryClick() {
    void dispatch(fetchFavorites());
  }

  async function handleSignOutClick() {
    const result = await dispatch(logout());

    if (logout.fulfilled.match(result) && result.payload) {
      void dispatch(fetchOffers());
    }
  }

  return (
    <header className="header" data-testid={TestId.Header}>
      <div className="container">
        <div className="header__wrapper">
          <div className="header__left">
            <Link className="header__logo-link" to={AppPath.Main}>
              <img className="header__logo" src="/img/logo.svg" alt="6 cities logo" width="81" height="41" />
            </Link>
          </div>
          {status !== 'unknown' && (
            <nav className="header__nav">
              <ul className="header__nav-list">
                {user ? (
                  <>
                    <li className="header__nav-item user">
                      <Link
                        className="header__nav-link header__nav-link--profile"
                        to={AppPath.Favorites}
                        data-testid={TestId.ProfileLink}
                      >
                        <div className="header__avatar-wrapper user__avatar-wrapper">
                          <img src={user.avatarUrl} alt="" width="20" height="20" />
                        </div>
                        <span className="header__user-name user__name">{user.email}</span>
                        <span className="header__favorite-count" data-testid={TestId.FavoritesCount}>
                          {favoritesStatus === 'success' ? favoritesCount : '…'}
                        </span>
                      </Link>
                    </li>
                    <li className="header__nav-item">
                      <button
                        className="header__nav-link button"
                        type="button"
                        onClick={() => void handleSignOutClick()}
                        disabled={isSigningOut}
                        data-testid={TestId.SignOut}
                      >
                        <span className="header__signout">Sign out</span>
                      </button>
                    </li>
                  </>
                ) : (
                  <li className="header__nav-item user">
                    <Link
                      className="header__nav-link header__nav-link--profile"
                      to={AppPath.Login}
                      data-testid={TestId.LoginLink}
                    >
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
        {sessionError && (
          <p role="alert">{sessionError} <button type="button" onClick={handleSessionRetryClick}>Retry</button></p>
        )}
        {user && favoritesStatus === 'error' && pathname !== AppPath.Favorites && (
          <p role="alert">Could not load favorites. <button type="button" onClick={handleFavoritesRetryClick}>Retry</button></p>
        )}
      </div>
    </header>
  );
}

export default Header;
