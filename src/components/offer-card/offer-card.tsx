import {generatePath, Link} from 'react-router-dom';
import {TestId} from '@/constants/test-id';
import {getRatingWidth} from '@/utils/get-rating-width';
import FavoriteButton from '@components/favorite-button/favorite-button';
import {AppPath} from '@router/paths';
import type {Offer, OfferCardVariant} from '@/types/offer';

type OfferCardProps = {
  offer: Offer;
  variant?: OfferCardVariant;
  onActiveOfferChange?: (id: string | null) => void;
};

function OfferCard({offer, variant = 'cities', onActiveOfferChange}: OfferCardProps) {
  const offerPath = generatePath(AppPath.Offer, {id: offer.id});
  const isCompact = variant === 'favorites';

  function handleCardMouseEnter() {
    onActiveOfferChange?.(offer.id);
  }

  function handleCardMouseLeave() {
    onActiveOfferChange?.(null);
  }

  return (
    <article
      data-testid={TestId.OfferCard}
      className={`${variant}__card place-card`}
      onMouseEnter={handleCardMouseEnter}
      onMouseLeave={handleCardMouseLeave}
    >
      {offer.isPremium && <div className="place-card__mark" data-testid={TestId.PremiumLabel}><span>Premium</span></div>}
      <div className={`${variant}__image-wrapper place-card__image-wrapper`}>
        <Link to={offerPath}>
          <img
            className="place-card__image"
            data-testid={TestId.OfferImage}
            src={offer.previewImage}
            width={isCompact ? 150 : 260}
            height={isCompact ? 110 : 200}
            alt={offer.title}
          />
        </Link>
      </div>
      <div className={isCompact ? 'favorites__card-info place-card__info' : 'place-card__info'}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value" data-testid={TestId.OfferPrice}>&euro;{offer.price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <FavoriteButton offerId={offer.id} variant="place-card" />
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{width: getRatingWidth(offer.rating)}}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={offerPath} data-testid={TestId.OfferLink}>{offer.title}</Link>
        </h2>
        <p className="place-card__type">{offer.type.charAt(0).toUpperCase() + offer.type.slice(1)}</p>
      </div>
    </article>
  );
}

export default OfferCard;

