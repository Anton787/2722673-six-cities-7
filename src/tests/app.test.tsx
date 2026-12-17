import {screen, waitFor} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import {renderApp} from '@/tests/render-app';
import {TEST_DETAILS} from '@/tests/test-utils';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

it('opens the city list at the root URL', () => {
  renderApp('/');
  expect(screen.getByTestId(TestId.MainTitle)).toHaveAccessibleName('Cities');
});

it('opens the login page for guests', () => {
  renderApp('/login');
  expect(screen.getByTestId(TestId.EmailInput)).toHaveAccessibleName('E-mail');
  expect(screen.getByTestId(TestId.EmailInput)).toHaveAttribute('type', 'email');
  expect(screen.getByTestId(TestId.PasswordInput)).toHaveAccessibleName('Password');
});

it('redirects guests from favorites to login', async () => {
  renderApp('/favorites');
  expect(await screen.findByTestId(TestId.EmailInput)).toBeInTheDocument();
  expect(window.location.pathname).toBe('/login');
});

it('opens the offer specified by the URL for guests', async () => {
  renderApp('/offer/one');
  expect(await screen.findByTestId(TestId.OfferTitle)).toHaveAccessibleName(TEST_DETAILS.title);
  expect(window.location.pathname).toBe('/offer/one');
});

it('redirects a missing offer to the 404 page', async () => {
  const {mock} = renderApp('/offer/missing', 'guest', (api) => {
    api.onGet('/offers/missing').reply(404);
    api.onAny().reply(200, []);
  });
  expect(await screen.findByTestId(TestId.NotFoundTitle)).toHaveTextContent('404 Not Found');
  expect(mock.history.get.map(({url}) => url)).toContain('/offers/missing');
  expect(window.location.pathname).toBe('/404');
});

it('redirects unknown URLs and keeps the header on the 404 page', async () => {
  renderApp('/unexpected');
  expect(await screen.findByTestId(TestId.NotFoundTitle)).toHaveTextContent('404 Not Found');
  expect(window.location.pathname).toBe('/404');
  expect(screen.getByTestId(TestId.Header)).toBeInTheDocument();
});

it('redirects signed-in users away from login', async () => {
  renderApp('/login', 'user');
  expect(await screen.findByTestId(TestId.OffersCount)).toHaveTextContent('3 places to stay in Paris');
  await waitFor(() => expect(screen.getByTestId(TestId.FavoritesCount)).toHaveTextContent(/^0$/));
  expect(window.location.pathname).toBe('/');
});

it('shows the empty favorites layout for a signed-in user', async () => {
  renderApp('/favorites', 'user');
  expect(await screen.findByTestId(TestId.EmptyFavoritesTitle)).toHaveTextContent('Nothing yet saved.');
  expect(screen.getByTestId(TestId.EmptyFavoritesDescription)).toHaveTextContent(/Save properties/);
});
