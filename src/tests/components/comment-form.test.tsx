import {screen} from '@testing-library/react';
import {expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import CommentForm from '@/components/comment-form/comment-form';
import {renderWithStore} from '@/tests/render-with-store';

it('renders an empty review form with five ratings and disabled submission', () => {
  renderWithStore(<CommentForm offerId="one" />, true);
  const field = screen.getByTestId(TestId.ReviewText);
  expect(field).toHaveAccessibleName('Your review');
  expect(field).toHaveValue('');
  expect(screen.getAllByTestId(TestId.ReviewRating)).toHaveLength(5);
  const submit = screen.getByTestId(TestId.ReviewSubmit);
  expect(submit).toHaveAccessibleName('Submit');
  expect(submit).toBeDisabled();
});
