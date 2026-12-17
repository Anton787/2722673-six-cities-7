import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {TestId} from '@/constants/test-id';
import Page from '@components/page/page';
import Spinner from '@components/spinner/spinner';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {fetchFavorites} from '@/store/favorite-actions';
import {AppPath} from '@router/paths';
import OffersList from '@components/offers-list/offers-list';
import {useAppSelector} from '@/hooks/use-app-selector';
import {selectFavoriteOffers, selectFavoritesStatus, selectHasPendingFavorites} from '@/store/selectors';

function FavoritesPage() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectFavoritesStatus);

  const hasPendingChanges = useAppSelector(selectHasPendingFavorites);
  const [needsRefresh, setNeedsRefresh] = useState(true);
  const offers = useAppSelector(selectFavoriteOffers);
  const cities = [...new Set(offers.map((offer) => offer.city.name))];
  const isWaiting = needsRefresh && hasPendingChanges;
  const isEmpty = !isWaiting && status === 'success' && offers.length === 0;

  useEffect(() => {
    if (needsRefresh && !hasPendingChanges) {
      setNeedsRefresh(false);
      void dispatch(fetchFavorites());
    }
  }, [dispatch, hasPendingChanges, needsRefresh]);

  function handleFavoritesRetry() {
    void dispatch(fetchFavorites());
  }

  return (
    <Page className={isEmpty ? 'page page--favorites-empty' : 'page'}>
      <main className={isEmpty ? 'page__main page__main--favorites page__main--favorites-empty' : 'page__main page__main--favorites'}>
        <div className="page__favorites-container container">
          <section className={`favorites${isEmpty ? ' favorites--empty' : ''}`}>
            {isEmpty ? <h1 className="visually-hidden">Favorites (empty)</h1> : <h1 className="favorites__title">Saved listing</h1>}
            {(isWaiting || status === 'idle' || status === 'loading') && <Spinner />}
            {status === 'error' && (
              <div role="alert">
                <p>Could not load favorites.</p>
                <button type="button" onClick={handleFavoritesRetry}>Try again</button>
              </div>
            )}
            {isEmpty && (
              <div className="favorites__status-wrapper">
                <b className="favorites__status" data-testid={TestId.EmptyFavoritesTitle}>Nothing yet saved.</b>
                <p className="favorites__status-description" data-testid={TestId.EmptyFavoritesDescription}>
                  Save properties to narrow down search or plan your future trips.
                </p>
              </div>
            )}
            {!isWaiting && status === 'success' && offers.length > 0 && (
              <ul className="favorites__list">
                {cities.map((city) => (
                  <li className="favorites__locations-items" key={city}>
                    <div className="favorites__locations locations locations--current">
                      <div className="locations__item">
                        <Link className="locations__item-link" to={AppPath.Main}><span>{city}</span></Link>
                      </div>
                    </div>
                    <OffersList offers={offers.filter((offer) => offer.city.name === city)} variant="favorites" />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
      <footer className={isEmpty ? 'footer' : 'footer container'}>
        <Link className="footer__logo-link" to={AppPath.Main}>
          <img className="footer__logo" src="/img/logo.svg" alt="6 cities logo" width="64" height="33" />
        </Link>
      </footer>
    </Page>
  );
}

export default FavoritesPage;

