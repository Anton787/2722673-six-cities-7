import {SortType} from '@/constants/sorting';
import type {Offer} from '@/types/offer';

export function sortOffers(offers: Offer[], sorting: SortType): Offer[] {
  const sortedOffers = [...offers];

  switch (sorting) {
    case SortType.PriceLowToHigh:
      return sortedOffers.sort((first, second) => first.price - second.price);
    case SortType.PriceHighToLow:
      return sortedOffers.sort((first, second) => second.price - first.price);
    case SortType.TopRatedFirst:
      return sortedOffers.sort((first, second) => second.rating - first.rating);
    default:
      return sortedOffers;
  }
}
