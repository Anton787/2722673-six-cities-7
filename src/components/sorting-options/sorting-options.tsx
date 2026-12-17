import {useState} from 'react';
import type {FormEvent, KeyboardEvent} from 'react';
import {TestId} from '@/constants/test-id';
import {SortType} from '@/constants/sorting';
import './sorting-options.css';

type SortingOptionsProps = {
  sorting: SortType;
  onSortingChange: (sorting: SortType) => void;
};

function SortingOptions({sorting, onSortingChange}: SortingOptionsProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  function handleToggleClick() {
    setIsOpen((current) => !current);
  }

  function handleToggleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape') {
      setIsOpen(false);
    }
  }

  function handleOptionClick(option: SortType) {
    onSortingChange(option);
    setIsOpen(false);
  }

  return (
    <form className="places__sorting" onSubmit={handleFormSubmit}>
      <span className="places__sorting-caption">Sort by </span>
      <button
        className="places__sorting-type sorting-options__toggle"
        type="button"
        aria-expanded={isOpen}
        data-testid={TestId.SortingToggle}
        onClick={handleToggleClick}
        onKeyDown={handleToggleKeyDown}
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
                onClick={() => handleOptionClick(option)}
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
