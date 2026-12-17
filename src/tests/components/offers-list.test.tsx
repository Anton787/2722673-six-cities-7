import {screen, within} from '@testing-library/react';
import {expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import {TEST_OFFER} from '@/tests/test-utils';
import OffersList from '@/components/offers-list/offers-list';
import {renderWithStore} from '@/tests/render-with-store';

it('renders a card for every offer with links, prices and premium labels', () => {
  const offers = [
    TEST_OFFER,
    {...TEST_OFFER, id: 'two', title: 'Loft', price: 75, isPremium: false},
  ];
  renderWithStore(<OffersList offers={offers} />);
  const cards = screen.getAllByTestId(TestId.OfferCard);
  expect(cards).toHaveLength(2);
  const first = within(cards[0]);
  const second = within(cards[1]);
  expect(first.getByTestId(TestId.PremiumLabel)).toHaveTextContent('Premium');
  expect(first.getByTestId(TestId.OfferImage)).toHaveAttribute('src', TEST_OFFER.previewImage);
  expect(first.getByTestId(TestId.OfferImage)).toHaveAccessibleName(TEST_OFFER.title);
  expect(second.queryByTestId(TestId.PremiumLabel)).not.toBeInTheDocument();
  expect(second.getByTestId(TestId.OfferLink)).toHaveTextContent('Loft');
  expect(second.getByTestId(TestId.OfferLink)).toHaveAttribute('href', '/offer/two');
  expect(second.getByTestId(TestId.OfferPrice)).toHaveTextContent('€75');
});
