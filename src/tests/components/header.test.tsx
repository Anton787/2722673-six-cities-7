import {fireEvent, screen} from '@testing-library/react';
import {afterEach, expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import {renderApp} from '@/tests/render-app';
import {TEST_USER} from '@/tests/test-utils';

afterEach(() => {
  window.history.replaceState(null, '', '/');
});

it('keeps the profile visible and allows retrying after logout fails', async () => {
  const {mock} = renderApp('/favorites', 'user');
  mock.onDelete('/logout').replyOnce(500).onDelete('/logout').reply(204);
  mock.onGet('/offers').reply(200, []);
  await screen.findByTestId(TestId.EmptyFavoritesTitle);
  const signOut = screen.getByTestId(TestId.SignOut);
  fireEvent.click(signOut);
  expect(signOut).toBeDisabled();
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not sign out');
  expect(screen.getByTestId(TestId.ProfileLink)).toHaveTextContent(TEST_USER.email);
  expect(signOut).toBeEnabled();
  fireEvent.click(signOut);
  expect(await screen.findByTestId(TestId.EmailInput)).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
