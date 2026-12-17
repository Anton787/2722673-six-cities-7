import {fireEvent, screen, waitFor} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {TestId} from '@/constants/test-id';
import {renderApp} from '@/tests/render-app';
import {TEST_OFFER, TEST_USER} from '@/tests/test-utils';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

it('opens the city suggested on the login page', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.55);
  renderApp('/login');
  fireEvent.click(screen.getByTestId(TestId.SuggestedCity));
  expect(screen.getByTestId(TestId.NoPlacesDescription)).toHaveTextContent('Amsterdam');
  expect(screen.getByRole('button', {name: 'Amsterdam'})).toHaveAttribute('aria-pressed', 'true');
});

it('validates credentials, retries login and clears the token on sign out', async () => {
  const {mock} = renderApp('/login');
  mock.onPost('/login').replyOnce(400).onPost('/login').reply(200, {...TEST_USER, token: 'session'});
  mock.onGet('/offers').reply(200, [TEST_OFFER]);
  mock.onDelete('/logout').reply(204);
  const email = screen.getByTestId(TestId.EmailInput);
  const password = screen.getByTestId(TestId.PasswordInput);
  const submit = screen.getByTestId(TestId.LoginSubmit);
  fireEvent.change(email, {target: {value: 'invalid'}});
  expect(email).toBeInvalid();
  fireEvent.change(email, {target: {value: TEST_USER.email}});
  for (const value of ['abc', '123', 'a1Ж']) {
    fireEvent.change(password, {target: {value}});
    expect(password).toBeInvalid();
  }
  fireEvent.change(password, {target: {value: 'a1!'}});
  expect(password).toBeValid();
  fireEvent.click(submit);
  expect(submit).toBeDisabled();
  expect(await screen.findByRole('alert')).toHaveTextContent('Check your email');
  expect(localStorage.getItem('six-cities-token')).toBeNull();
  fireEvent.click(submit);
  expect(await screen.findByTestId(TestId.ProfileLink)).toHaveTextContent(TEST_USER.email);
  expect(localStorage.getItem('six-cities-token')).toBe('session');
  await waitFor(() => expect(screen.getByTestId(TestId.OffersCount)).toHaveTextContent('1 place to stay in Paris'));
  fireEvent.click(screen.getByTestId(TestId.SignOut));
  expect(await screen.findByTestId(TestId.LoginLink)).toBeInTheDocument();
  expect(localStorage.getItem('six-cities-token')).toBeNull();
  await screen.findByTestId(TestId.OffersCount);
});
