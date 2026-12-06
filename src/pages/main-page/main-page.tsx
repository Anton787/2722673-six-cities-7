import Spinner from '@components/spinner/spinner';
import {useState} from 'react';
import {SortType} from '@/constants/sorting';
import {sortOffers} from '@/utils/sort-offers';
import SortingOptions from '@components/sorting-options/sorting-options';
import CitiesList from '@components/cities-list/cities-list';
import {CITIES} from '@/constants/city';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {changeCity, fetchOffers} from '@/store/action';
import {selectCity, selectCityOffers, selectOffersStatus} from '@/store/selectors';
import Header from '@components/header/header';
import OffersList from '@components/offers-list/offers-list';
import Map from '@components/map/map';

type MainPageProps = {
  favoritesCount: number;
};

function MainPage({favoritesCount}: MainPageProps) {
  const dispatch = useAppDispatch();
  const offersStatus = useAppSelector(selectOffersStatus);
  const city = useAppSelector(selectCity);
  const offers = useAppSelector(selectCityOffers);
  const [sorting, setSorting] = useState(SortType.Popular);
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const sortedOffers = sortOffers(offers, sorting);
  const hasOffers = offers.length > 0;

  function handleCityChange(selectedCity: string) {
    if (selectedCity !== city) {
      dispatch(changeCity(selectedCity));
      setSorting(SortType.Popular);
      setActiveOfferId(null);
    }
  }

  function handleSortingChange(selectedSorting: SortType) {
    setSorting(selectedSorting);
    setActiveOfferId(null);
  }

  function handleOffersRetry() {
    void dispatch(fetchOffers());
  }

  if (offersStatus === 'loading') {
    return <Spinner />;
  }

  if (offersStatus === 'error') {
    return (
      <main className="container">
        <p role="alert">Could not load rental offers.</p>
        <button type="button" onClick={handleOffersRetry}>Try again</button>
      </main>
    );
  }

  return (
    <div className="page page--gray page--main">
      <Header favoritesCount={favoritesCount} />

      <main className={`page__main page__main--index${hasOffers ? '' : ' page__main--index-empty'}`}>
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <CitiesList cities={CITIES} selectedCity={city} onCityChange={handleCityChange} />
        </div>
        <div className="cities">
          <div className={`cities__places-container container${hasOffers ? '' : ' cities__places-container--empty'}`}>
            {hasOffers ? (
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">{offers.length} places to stay in {city}</b>
                <SortingOptions key={city} sorting={sorting} onSortingChange={handleSortingChange} />
                <OffersList offers={sortedOffers} onActiveOfferChange={setActiveOfferId} />
              </section>
            ) : (
              <section className="cities__no-places">
                <div className="cities__status-wrapper tabs__content">
                  <b className="cities__status">No places to stay available</b>
                  <p className="cities__status-description">We could not find any property available at the moment in {city}</p>
                </div>
              </section>
            )}
            <div className="cities__right-section">
              {hasOffers && <Map key={city} city={offers[0].city} offers={offers} activeOfferId={activeOfferId} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default MainPage;

