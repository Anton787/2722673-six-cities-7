import {screen} from '@testing-library/react';
import {expect, it} from 'vitest';
import {TestId} from '@/constants/test-id';
import {TEST_USER} from '@/tests/test-utils';
import Page from '@/components/page/page';
import {renderWithStore} from '@/tests/render-with-store';

it('renders the guest header and page content', () => {
  renderWithStore(<Page><main>Content</main></Page>);
  const link = screen.getByTestId(TestId.LoginLink);
  expect(link).toHaveAccessibleName('Sign in');
  expect(link).toHaveAttribute('href', '/login');
  expect(screen.getByTestId(TestId.Page)).toHaveTextContent('Content');
});

it('renders the profile link and sign-out button for a signed-in user', () => {
  renderWithStore(<Page>Content</Page>, true);
  const profile = screen.getByTestId(TestId.ProfileLink);
  expect(profile).toHaveTextContent(TEST_USER.email);
  expect(profile).toHaveAttribute('href', '/favorites');
  expect(screen.getByTestId(TestId.SignOut)).toHaveAccessibleName('Sign out');
});
