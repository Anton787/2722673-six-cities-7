import {act, fireEvent, screen} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import {SortType} from '@/constants/sorting';
import {TestId} from '@/constants/test-id';
import {renderApp} from '@/tests/render-app';
import {fetchOffers} from '@/store/action';
import {TEST_OFFER} from '@/tests/test-utils';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

it('sorts by price and rating, restores API order and resets sorting on city change', () => {
  renderApp('/');
  const toggle = screen.getByTestId(TestId.SortingToggle);
  fireEvent.click(toggle);
  fireEvent.keyDown(toggle, {key: 'Escape'});
  expect(toggle).toHaveAttribute('aria-expanded', 'false');

  function checkOrder(option: SortType, titles: string[]) {
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole('button', {name: option}));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByTestId(TestId.OfferLink).map((link) => link.textContent)).toEqual(titles);
  }

  const titlesByAscendingPrice = ['Budget room', 'Loft', TEST_OFFER.title];
  checkOrder(SortType.PriceLowToHigh, titlesByAscendingPrice);
  checkOrder(SortType.PriceHighToLow, [TEST_OFFER.title, 'Loft', 'Budget room']);
  checkOrder(SortType.TopRatedFirst, ['Loft', TEST_OFFER.title, 'Budget room']);
  checkOrder(SortType.Popular, [TEST_OFFER.title, 'Budget room', 'Loft']);
  checkOrder(SortType.PriceLowToHigh, titlesByAscendingPrice);
  fireEvent.click(screen.getByRole('button', {name: 'Cologne'}));
  expect(screen.getByTestId(TestId.NoPlacesDescription)).toHaveTextContent('Cologne');
  expect(screen.queryByTestId(TestId.OfferCard)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', {name: 'Paris'}));
  expect(screen.getByTestId(TestId.SortingToggle)).toHaveTextContent(SortType.Popular);
});

it('highlights only the hovered marker and opens the corresponding offer', async () => {
  renderApp('/');
  const card = screen.getAllByTestId(TestId.OfferCard)[0];
  const marker = screen.getByTitle(TEST_OFFER.title);
  expect(marker).toHaveAttribute('src', '/img/pin.svg');
  fireEvent.mouseEnter(card);
  expect(marker).toHaveAttribute('src', '/img/pin-active.svg');
  expect(screen.getByTitle('Budget room')).toHaveAttribute('src', '/img/pin.svg');
  fireEvent.mouseLeave(card);
  expect(marker).toHaveAttribute('src', '/img/pin.svg');
  fireEvent.click(screen.getAllByTestId(TestId.OfferLink)[0]);
  expect(await screen.findByTestId(TestId.OfferTitle)).toHaveTextContent(TEST_OFFER.title);
});

it('retries the main list after a network error', async () => {
  const {store, mock} = renderApp('/');
  mock.onGet('/offers').networkErrorOnce().onGet('/offers').reply(200, [TEST_OFFER]);
  await act(async () => {
    await store.dispatch(fetchOffers());
  });
  expect(screen.getByRole('alert')).toHaveTextContent('Could not load rental offers');
  fireEvent.click(screen.getByRole('button', {name: 'Try again'}));
  expect(screen.getByTestId(TestId.Spinner)).toBeInTheDocument();
  expect(await screen.findByTestId(TestId.OfferLink)).toHaveTextContent(TEST_OFFER.title);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
