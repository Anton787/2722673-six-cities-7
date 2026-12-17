import {useMemo, useState} from 'react';
import {TestId} from '@/constants/test-id';
import Page from '@components/page/page';
import NoPlaces from '@components/no-places/no-places';
import Spinner from '@components/spinner/spinner';
import {SortType} from '@/constants/sorting';
import {sortOffers} from '@/utils/sort-offers';
import SortingOptions from '@components/sorting-options/sorting-options';
import CitiesList from '@components/cities-list/cities-list';
import {CITIES} from '@/constants/city';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {changeCity, fetchOffers} from '@/store/action';
import {selectCity, selectCityOffers, selectOffersStatus} from '@/store/selectors';
import OffersList from '@components/offers-list/offers-list';
import Map from '@components/map/map';

function MainPage() {
  const dispatch = useAppDispatch();
  const offersStatus = useAppSelector(selectOffersStatus);
  const city = useAppSelector(selectCity);
  const offers = useAppSelector(selectCityOffers);
  const [sorting, setSorting] = useState(SortType.Popular);
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const sortedOffers = useMemo(() => sortOffers(offers, sorting), [offers, sorting]);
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
    return <Page><Spinner /></Page>;
  }

  if (offersStatus === 'error') {
    return (
      <Page>
        <main className="container">
          <p role="alert">Could not load rental offers.</p>
          <button type="button" onClick={handleOffersRetry}>Try again</button>
        </main>
      </Page>
    );
  }

  return (
    <Page className="page page--gray page--main">
      <main className={`page__main page__main--index${hasOffers ? '' : ' page__main--index-empty'}`}>
        <h1 className="visually-hidden" data-testid={TestId.MainTitle}>Cities</h1>
        <div className="tabs">
          <CitiesList cities={CITIES} selectedCity={city} onCityChange={handleCityChange} />
        </div>
        <div className="cities">
          <div className={`cities__places-container container${hasOffers ? '' : ' cities__places-container--empty'}`}>
            {hasOffers ? (
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found" data-testid={TestId.OffersCount}>{offers.length} {offers.length === 1 ? 'place' : 'places'} to stay in {city}</b>
                <SortingOptions key={city} sorting={sorting} onSortingChange={handleSortingChange} />
                <OffersList offers={sortedOffers} onActiveOfferChange={setActiveOfferId} />
              </section>
            ) : (
              <NoPlaces city={city} />
            )}
            <div className="cities__right-section">
              {hasOffers && <Map key={city} city={offers[0].city} offers={offers} activeOfferId={activeOfferId} />}
            </div>
          </div>
        </div>
      </main>
    </Page>
  );
}

export default MainPage;

