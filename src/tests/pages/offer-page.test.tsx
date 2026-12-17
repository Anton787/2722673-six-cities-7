import {fireEvent, screen, waitFor} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {TestId} from '@/constants/test-id';
import {renderApp} from '@/tests/render-app';
import {TEST_DETAILS, TEST_OFFER, TEST_REVIEW, TEST_USER} from '@/tests/test-utils';

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

it('shows the first six photos including repeats, exact rating and rounded stars', async () => {
  const images = ['/same.jpg', '/same.jpg', ...TEST_DETAILS.images];
  const errors = vi.spyOn(console, 'error');
  renderApp('/offer/one', 'guest', (mock) => {
    mock.onGet('/offers/one').reply(200, {...TEST_DETAILS, images});
  });
  const photos = await screen.findAllByTestId(TestId.OfferPhoto);
  expect(photos.map((photo) => photo.getAttribute('src'))).toEqual(images.slice(0, 6));
  expect(errors).not.toHaveBeenCalled();
  expect(screen.getByTestId(TestId.OfferRating)).toHaveTextContent('4.7');
  expect(screen.getByTestId(TestId.OfferStars)).toHaveStyle({width: '100%'});
  expect(screen.getByTestId(TestId.Bedrooms)).toHaveTextContent(/^1 Bedroom$/);
  expect(screen.getByTestId(TestId.MaxAdults)).toHaveTextContent(/^Max 1 adult$/);
  expect(screen.queryByTestId(TestId.HostStatus)).not.toBeInTheDocument();
  expect(screen.queryByTestId(TestId.ReviewText)).not.toBeInTheDocument();
});

it('shows Pro for a professional host and uses plural labels for larger offers', async () => {
  renderApp('/offer/one', 'guest', (mock) => {
    mock.onGet('/offers/one').reply(200, {
      ...TEST_DETAILS,
      host: {...TEST_USER, isPro: true},
      bedrooms: 2,
      maxAdults: 3,
      images: ['/room.jpg'],
      rating: 3.4,
    });
  });
  expect(await screen.findByTestId(TestId.HostStatus)).toHaveTextContent('Pro');
  expect(screen.getByTestId(TestId.Bedrooms)).toHaveTextContent(/^2 Bedrooms$/);
  expect(screen.getByTestId(TestId.MaxAdults)).toHaveTextContent(/^Max 3 adults$/);
  expect(screen.getAllByTestId(TestId.OfferPhoto)).toHaveLength(1);
  expect(screen.getByTestId(TestId.OfferStars)).toHaveStyle({width: '60%'});
});

it('keeps the current marker active while hovering the first three nearby offers', async () => {
  const nearbyOffers = Array.from({length: 4}, (_, index) => ({
    ...TEST_OFFER,
    id: String(index),
    title: `Nearby ${index}`,
  }));
  renderApp('/offer/one', 'guest', (mock) => {
    mock.onGet('/offers/one/nearby').reply(200, [TEST_OFFER, ...nearbyOffers]);
  });
  const cards = await screen.findAllByTestId(TestId.OfferCard);
  expect(cards).toHaveLength(3);
  cards.forEach((card, index) => {
    expect(card).toHaveTextContent(nearbyOffers[index].title);
    fireEvent.mouseEnter(card);
    expect(screen.getByTitle(nearbyOffers[index].title)).toHaveAttribute('src', '/img/pin.svg');
    expect(screen.getByTitle(TEST_OFFER.title)).toHaveAttribute('src', '/img/pin-active.svg');
  });
  expect(screen.queryByTitle(nearbyOffers[3].title)).not.toBeInTheDocument();
});

it('keeps the offer visible when related requests fail', async () => {
  renderApp('/offer/one', 'guest', (mock) => {
    mock.onGet('/comments/one').reply(404);
    mock.onGet('/offers/one/nearby').networkError();
  });
  expect(await screen.findByTestId(TestId.OfferTitle)).toHaveTextContent(TEST_DETAILS.title);
  expect(screen.getAllByRole('alert')).toHaveLength(2);
  expect(window.location.pathname).toBe('/offer/one');
});

it('shows a loading error instead of redirecting to 404 on a server failure', async () => {
  renderApp('/offer/one', 'guest', (mock) => {
    mock.onGet('/offers/one').reply(500);
  });
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the rental offer');
  expect(screen.getByTestId(TestId.Header)).toBeInTheDocument();
  expect(window.location.pathname).toBe('/offer/one');
});

it('requires a rating and a comment of 50 to 300 characters', async () => {
  renderApp('/offer/one', 'user');
  const field = await screen.findByTestId(TestId.ReviewText);
  const submit = screen.getByTestId(TestId.ReviewSubmit);
  fireEvent.change(field, {target: {value: TEST_REVIEW.comment}});
  expect(submit).toBeDisabled();
  for (const rating of screen.getAllByTestId(TestId.ReviewRating)) {
    fireEvent.click(rating);
    expect(submit).toBeEnabled();
  }
  for (const value of ['x'.repeat(49), 'x'.repeat(301), ' '.repeat(50)]) {
    fireEvent.change(field, {target: {value}});
    expect(submit).toBeDisabled();
  }
  for (const length of [300, 50]) {
    fireEvent.change(field, {target: {value: 'x'.repeat(length)}});
    expect(submit).toBeEnabled();
  }
});

it('retains failed reviews, clears successful ones and allows another submission', async () => {
  const {mock} = renderApp('/offer/one', 'user');
  mock.onPost('/comments/one').replyOnce(500)
    .onPost('/comments/one').replyOnce(201, TEST_REVIEW)
    .onPost('/comments/one').reply(201, {...TEST_REVIEW, id: 'second'});
  const field = await screen.findByTestId(TestId.ReviewText);
  const submit = screen.getByTestId(TestId.ReviewSubmit);
  const rating = screen.getAllByTestId(TestId.ReviewRating)[0];
  fireEvent.click(rating);
  fireEvent.change(field, {target: {value: TEST_REVIEW.comment}});
  fireEvent.click(submit);
  expect(field).toBeDisabled();
  expect(rating).toBeDisabled();
  expect(submit).toBeDisabled();
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not submit');
  expect(field).toHaveValue(TEST_REVIEW.comment);
  expect(rating).toBeChecked();
  fireEvent.click(submit);
  await waitFor(() => expect(field).toHaveValue(''));
  expect(rating).not.toBeChecked();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.getByTestId(TestId.ReviewComment)).toHaveTextContent(TEST_REVIEW.comment);
  expect(JSON.parse(String(mock.history.post[1].data))).toEqual({comment: TEST_REVIEW.comment, rating: 5});
  fireEvent.click(rating);
  fireEvent.change(field, {target: {value: TEST_REVIEW.comment}});
  fireEvent.click(submit);
  await waitFor(() => expect(screen.getAllByTestId(TestId.Review)).toHaveLength(2));
});
