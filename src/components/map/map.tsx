import {useEffect, useRef} from 'react';
import {Icon, Marker, layerGroup} from 'leaflet';
import useMap from '@/hooks/use-map';
import type {BaseOffer, City, Offer} from '@/types/offer';
import 'leaflet/dist/leaflet.css';

type MapProps = {
  city: City;
  offers: Offer[];
  currentOffer?: BaseOffer;
  activeOfferId?: string | null;
  variant?: 'cities' | 'offer';
};

const OFFER_ICON = new Icon({
  iconUrl: '/img/pin.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

const CURRENT_OFFER_ICON = new Icon({
  iconUrl: '/img/pin-active.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

function OffersMap({city, offers, currentOffer, activeOfferId, variant = 'cities'}: MapProps) {
  const mapRef = useRef<HTMLElement | null>(null);
  const map = useMap(mapRef, city);
  const offerMarkers = useRef(new Map<string, Marker>());
  const highlightedMarker = useRef<Marker | null>(null);

  useEffect(() => {
    if (!map) {
      return;
    }

    const markersLayer = layerGroup().addTo(map);

    offers.forEach((offer) => {
      const marker = new Marker([offer.location.latitude, offer.location.longitude], {
        icon: OFFER_ICON,
        title: offer.title,
      }).addTo(markersLayer);
      offerMarkers.current.set(offer.id, marker);
    });

    if (currentOffer) {
      new Marker([currentOffer.location.latitude, currentOffer.location.longitude], {
        icon: CURRENT_OFFER_ICON,
        title: currentOffer.title,
      }).addTo(markersLayer);
    }

    const markers = offerMarkers.current;

    return () => {
      markers.clear();
      highlightedMarker.current = null;
      map.removeLayer(markersLayer);
    };
  }, [map, offers, currentOffer]);

  useEffect(() => {
    const nextMarker = variant === 'cities' && activeOfferId
      ? offerMarkers.current.get(activeOfferId) ?? null
      : null;

    if (highlightedMarker.current !== nextMarker) {
      highlightedMarker.current?.setIcon(OFFER_ICON);
      nextMarker?.setIcon(CURRENT_OFFER_ICON);
      highlightedMarker.current = nextMarker;
    }
  }, [map, offers, currentOffer, activeOfferId, variant]);

  return <section className={`${variant}__map map`} ref={mapRef} aria-label={`Rental offers in ${city.name}`} />;
}

export default OffersMap;
