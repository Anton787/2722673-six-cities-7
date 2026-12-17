import {render, screen} from '@testing-library/react';
import {expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import {TEST_REVIEW, TEST_USER} from '@/tests/test-utils';
import ReviewsList from '@/components/reviews-list/reviews-list';

it('renders the review author, text and month', () => {
  render(<ReviewsList reviews={[TEST_REVIEW]} />);
  expect(screen.getByTestId(TestId.ReviewAuthor)).toHaveTextContent(TEST_USER.name);
  expect(screen.getByTestId(TestId.ReviewComment)).toHaveTextContent(TEST_REVIEW.comment);
  const date = screen.getByTestId(TestId.ReviewDate);
  expect(date).toHaveAttribute('datetime', TEST_REVIEW.date);
  expect(date).toHaveTextContent(/^January 2025$/);
});

it('counts all reviews and displays the ten newest in descending order', () => {
  const reviews = Array.from({length: 12}, (_, index) => ({
    ...TEST_REVIEW,
    id: String(index),
    comment: `Comment ${index}`,
    date: new Date(2025, index, 15).toISOString(),
  }));
  render(<ReviewsList reviews={reviews} />);
  expect(screen.getByTestId(TestId.ReviewsTitle)).toHaveTextContent('Reviews · 12');
  const items = screen.getAllByTestId(TestId.Review);
  expect(items).toHaveLength(10);
  expect(items[0]).toHaveTextContent('Comment 11');
  expect(items[9]).toHaveTextContent('Comment 2');
});
