import {fireEvent, screen, within} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import {renderApp} from '@/tests/render-app';
import {TEST_OFFER} from '@/tests/test-utils';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

it('removes the last saved offer and updates the header', async () => {
  const {mock} = renderApp('/favorites', 'user', (api) => {
    api.onGet('/favorite').reply(200, [{...TEST_OFFER, isFavorite: true}]);
  });
  mock.onPost('/favorite/one/0').reply(200, TEST_OFFER);
  const button = await screen.findByTestId(TestId.FavoriteButton);
  expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByTestId(TestId.FavoritesCount)).toHaveTextContent(/^1$/);
  fireEvent.click(button);
  expect(await screen.findByTestId(TestId.EmptyFavoritesTitle)).toBeInTheDocument();
  expect(screen.getByTestId(TestId.FavoritesCount)).toHaveTextContent(/^0$/);
});

it('retries loading favorites and groups saved offers by city', async () => {
  const saved = {...TEST_OFFER, isFavorite: true};
  const {mock} = renderApp('/favorites', 'user', (api) => {
    api.onGet('/favorite').reply(500);
  });
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load favorites');
  mock.onGet('/favorite').reply(200, [
    saved,
    {...saved, id: 'two', city: {...saved.city, name: 'Hamburg'}},
    {...saved, id: 'three'},
  ]);
  fireEvent.click(screen.getByRole('button', {name: 'Try again'}));
  expect(await screen.findAllByTestId(TestId.OfferCard)).toHaveLength(3);
  function getGroupLinks(city: string) {
    const group = screen.getByRole('link', {name: city}).closest('li');
    if (!group) {
      throw new Error(`Missing favorites group for ${city}`);
    }
    return within(group).getAllByTestId(TestId.OfferLink).map((link) => link.getAttribute('href'));
  }

  expect(getGroupLinks('Paris')).toEqual(['/offer/one', '/offer/three']);
  expect(getGroupLinks('Hamburg')).toEqual(['/offer/two']);
  expect(screen.getByTestId(TestId.FavoritesCount)).toHaveTextContent(/^3$/);
});
