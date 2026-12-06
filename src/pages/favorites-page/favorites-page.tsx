import {useEffect} from 'react';
import Spinner from '@components/spinner/spinner';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {fetchFavorites} from '@/store/favorite-actions';
import Header from '@components/header/header';
import {Link} from 'react-router-dom';
import {AppPath} from '@router/paths';
import OffersList from '@components/offers-list/offers-list';
import {useAppSelector} from '@/hooks/use-app-selector';
import {selectFavoriteOffers, selectFavoritesStatus} from '@/store/selectors';

function FavoritesPage() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectFavoritesStatus);

  useEffect(() => {
    void dispatch(fetchFavorites());
  }, [dispatch]);

  function handleFavoritesRetry() {
    void dispatch(fetchFavorites());
  }

  const offers = useAppSelector(selectFavoriteOffers);
  const cities = [...new Set(offers.map((offer) => offer.city.name))];
  return (
    <div className="page">
      <Header />

      <main className="page__main page__main--favorites">
        <div className="page__favorites-container container">
          <section className={`favorites${offers.length === 0 ? ' favorites--empty' : ''}`}>
            <h1 className="favorites__title">Saved listing</h1>
            {(status === 'idle' || status === 'loading') && <Spinner />}
            {status === 'error' && (
              <div role="alert">
                <p>Could not load favorites.</p>
                <button type="button" onClick={handleFavoritesRetry}>Try again</button>
              </div>
            )}
            {status === 'success' && offers.length === 0 && <p className="favorites__status">Nothing yet saved.</p>}
            {status === 'success' && offers.length > 0 && (
              <ul className="favorites__list">
                {cities.map((city) => (
                  <li className="favorites__locations-items" key={city}>
                    <div className="favorites__locations locations locations--current">
                      <div className="locations__item">
                        <Link className="locations__item-link" to={AppPath.main}><span>{city}</span></Link>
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
      <footer className="footer container">
        <Link className="footer__logo-link" to={AppPath.main}>
          <img className="footer__logo" src="/img/logo.svg" alt="6 cities logo" width="64" height="33" />
        </Link>
      </footer>
    </div>
  );
}

export default FavoritesPage;

