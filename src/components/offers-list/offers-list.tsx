import {memo} from 'react';
import OfferCard from '@components/offer-card/offer-card';
import type {Offer, OfferCardVariant} from '@/types/offer';

type OffersListProps = {
  offers: Offer[];
  variant?: OfferCardVariant;
  onActiveOfferChange?: (id: string | null) => void;
};

const OffersList = memo(({offers, variant = 'cities', onActiveOfferChange}: OffersListProps) => {
  const listClassName = variant === 'favorites' ? 'favorites__places' : `${variant}__list places__list`;

  return (
    <div
      className={variant === 'cities' ? 'cities__places-list places__list tabs__content' : listClassName}
    >
      {offers.map((offer) => (
        <OfferCard key={offer.id} offer={offer} variant={variant} onActiveOfferChange={onActiveOfferChange} />
      ))}
    </div>
  );
});

OffersList.displayName = 'OffersList';

export default OffersList;
