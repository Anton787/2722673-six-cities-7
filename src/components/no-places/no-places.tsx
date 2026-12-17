import {TestId} from '@/constants/test-id';

type NoPlacesProps = {
  city: string;
};

function NoPlaces({city}: NoPlacesProps) {
  return (
    <section className="cities__no-places">
      <div className="cities__status-wrapper tabs__content">
        <b className="cities__status" data-testid={TestId.NoPlacesTitle}>No places to stay available</b>
        <p className="cities__status-description" data-testid={TestId.NoPlacesDescription}>
          We could not find any property available at the moment in {city}
        </p>
      </div>
    </section>
  );
}

export default NoPlaces;
