import type {BaseOffer, City, DetailedOffer, Host, Location, Offer, OfferType, Review} from '@/types/offer';

const OFFER_TYPES: readonly OfferType[] = ['apartment', 'room', 'house', 'hotel'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isLocation(value: unknown): value is Location {
  return isRecord(value)
    && isFiniteNumber(value.latitude)
    && isFiniteNumber(value.longitude)
    && isFiniteNumber(value.zoom);
}

function isCity(value: unknown): value is City {
  return isRecord(value) && isString(value.name) && isLocation(value.location);
}

function isHost(value: unknown): value is Host {
  return isRecord(value)
    && isString(value.name)
    && isString(value.avatarUrl)
    && typeof value.isPro === 'boolean';
}

function isBaseOffer(value: unknown): value is BaseOffer & Record<string, unknown> {
  return isRecord(value)
    && isString(value.id)
    && isString(value.title)
    && OFFER_TYPES.some((type) => type === value.type)
    && isFiniteNumber(value.price)
    && isFiniteNumber(value.rating)
    && typeof value.isPremium === 'boolean'
    && typeof value.isFavorite === 'boolean'
    && isCity(value.city)
    && isLocation(value.location);
}

export function isOffer(value: unknown): value is Offer {
  return isBaseOffer(value) && isString(value.previewImage);
}

export function isReview(value: unknown): value is Review {
  return isRecord(value)
    && isString(value.id)
    && isString(value.comment)
    && isFiniteNumber(value.rating)
    && isHost(value.user)
    && isString(value.date)
    && Number.isFinite(Date.parse(value.date));
}

function isArrayOf<T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(isItem);
}

export function isOffersResponse(value: unknown): value is Offer[] {
  return isArrayOf(value, isOffer);
}

export function isDetailedOffer(value: unknown): value is DetailedOffer {
  return isBaseOffer(value)
    && isString(value.description)
    && isFiniteNumber(value.bedrooms)
    && isFiniteNumber(value.maxAdults)
    && isHost(value.host)
    && isArrayOf(value.images, isString)
    && isArrayOf(value.goods, isString);
}

export function isReviewsResponse(value: unknown): value is Review[] {
  return isArrayOf(value, isReview);
}
