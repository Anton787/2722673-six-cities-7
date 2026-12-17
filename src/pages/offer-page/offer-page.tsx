import {useEffect} from 'react';
import {Navigate, useParams} from 'react-router-dom';
import {TestId} from '@/constants/test-id';
import {getRatingWidth} from '@/utils/get-rating-width';
import {MAX_OFFER_IMAGES_COUNT} from '@/constants/offer';
import Page from '@components/page/page';
import FavoriteButton from '@components/favorite-button/favorite-button';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {fetchOfferDetails} from '@/store/action';
import {selectAuthorizationStatus, selectDisplayedNearbyOffers, selectOfferDetails} from '@/store/selectors';
import Spinner from '@components/spinner/spinner';
import ReviewsList from '@components/reviews-list/reviews-list';
import OffersMap from '@components/map/map';
import {AppPath} from '@router/paths';
import CommentForm from '@components/comment-form/comment-form';
import OffersList from '@components/offers-list/offers-list';
import NotFoundPage from '@pages/not-found-page/not-found-page';

function OfferPage() {
  const {id} = useParams();
  const dispatch = useAppDispatch();
  const details = useAppSelector(selectOfferDetails);
  const displayedNearbyOffers = useAppSelector(selectDisplayedNearbyOffers);
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);

  useEffect(() => {
    if (id) {
      const request = dispatch(fetchOfferDetails(id));
      return () => request.abort();
    }
  }, [dispatch, id]);

  if (!id) {
    return <NotFoundPage />;
  }

  if (!details || details.id !== id || details.status === 'loading') {
    return <Page><Spinner /></Page>;
  }

  if (details.status === 'not-found') {
    return <Navigate to={AppPath.OfferNotFound} replace />;
  }

  if (!details.data) {
    return <Page><main className="container"><p role="alert">Could not load the rental offer.</p></main></Page>;
  }

  const {offer, comments: offerComments} = details.data;
  const imageCounts = new Map<string, number>();
  const photos = offer.images.slice(0, MAX_OFFER_IMAGES_COUNT).map((src) => {
    const count = (imageCounts.get(src) ?? 0) + 1;
    imageCounts.set(src, count);
    return {src, key: `${src}-${count}`};
  });

  return (
    <Page className="page">
      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {photos.map(({src, key}) => (
                <div className="offer__image-wrapper" key={key}>
                  <img data-testid={TestId.OfferPhoto} className="offer__image" src={src} alt={offer.title} />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && <div className="offer__mark"><span>Premium</span></div>}
              <div className="offer__name-wrapper">
                <h1 className="offer__name" data-testid={TestId.OfferTitle}>
                  {offer.title}
                </h1>
                <FavoriteButton offerId={offer.id} variant="offer" />
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span data-testid={TestId.OfferStars} style={{width: getRatingWidth(offer.rating)}}></span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span data-testid={TestId.OfferRating} className="offer__rating-value rating__value">{offer.rating}</span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {offer.type.charAt(0).toUpperCase() + offer.type.slice(1)}
                </li>
                <li className="offer__feature offer__feature--bedrooms" data-testid={TestId.Bedrooms}>
                  {offer.bedrooms} {offer.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                </li>
                <li className="offer__feature offer__feature--adults" data-testid={TestId.MaxAdults}>
                  Max {offer.maxAdults} {offer.maxAdults === 1 ? 'adult' : 'adults'}
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">{offer.goods.map((good) => <li className="offer__inside-item" key={good}>{good}</li>)}</ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div className={`offer__avatar-wrapper ${offer.host.isPro ? 'offer__avatar-wrapper--pro' : ''} user__avatar-wrapper`}>
                    <img
                      className="offer__avatar user__avatar"
                      src={offer.host.avatarUrl}
                      width="74"
                      height="74"
                      alt="Host avatar"
                    />
                  </div>
                  <span className="offer__user-name">
                    {offer.host.name}
                  </span>
                  {offer.host.isPro && <span data-testid={TestId.HostStatus} className="offer__user-status">Pro</span>}
                </div>
                <div className="offer__description"><p className="offer__text">{offer.description}</p></div>
              </div>
              <section className="offer__reviews reviews">
                {details.data.commentsUnavailable && <p role="alert">Could not load reviews.</p>}
                {(!details.data.commentsUnavailable || offerComments.length > 0) && <ReviewsList reviews={offerComments} />}
                {authorizationStatus === 'authorized' && <CommentForm key={offer.id} offerId={offer.id} />}
              </section>
            </div>
          </div>
          <OffersMap city={offer.city} offers={displayedNearbyOffers} currentOffer={offer} variant="offer" />
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">Other places in the neighbourhood</h2>
            {details.data.nearbyUnavailable && <p role="alert">Could not load nearby offers.</p>}
            <OffersList offers={displayedNearbyOffers} variant="near-places" />
          </section>
        </div>
      </main>
    </Page>
  );
}

export default OfferPage;

