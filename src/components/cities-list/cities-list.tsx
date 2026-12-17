import {TestId} from '@/constants/test-id';
import './cities-list.css';

type CitiesListProps = {
  cities: readonly string[];
  selectedCity: string;
  onCityChange: (city: string) => void;
};

function CitiesList({cities, selectedCity, onCityChange}: CitiesListProps) {
  return (
    <section className="locations container">
      <ul className="locations__list tabs__list">
        {cities.map((city) => (
          <li className="locations__item" key={city}>
            <button
              className={`locations__item-link tabs__item cities-list__button${city === selectedCity ? ' tabs__item--active' : ''}`}
              type="button"
              aria-pressed={city === selectedCity}
              data-testid={TestId.CityButton}
              onClick={() => onCityChange(city)}
            >
              <span>{city}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default CitiesList;
