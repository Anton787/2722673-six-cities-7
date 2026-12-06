import {useState} from 'react';
import {SortType} from '@/constants/sorting';
import './sorting-options.css';

type SortingOptionsProps = {
  sorting: SortType;
  onSortingChange: (sorting: SortType) => void;
};

function SortingOptions({sorting, onSortingChange}: SortingOptionsProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <form className="places__sorting" onSubmit={(event) => event.preventDefault()}>
      <span className="places__sorting-caption">Sort by </span>
      <button
        className="places__sorting-type sorting-options__toggle"
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setIsOpen(false);
          }
        }}
      >
        {sorting}
        <svg className="places__sorting-arrow" width="7" height="4">
          <use xlinkHref="#icon-arrow-select" />
        </svg>
      </button>
      {isOpen && (
        <ul className="places__options places__options--custom places__options--opened">
          {Object.values(SortType).map((option) => (
            <li key={option}>
              <button
                className={`places__option sorting-options__option${option === sorting ? ' places__option--active' : ''}`}
                type="button"
                aria-pressed={option === sorting}
                onClick={() => {
                  onSortingChange(option);
                  setIsOpen(false);
                }}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

export default SortingOptions;
