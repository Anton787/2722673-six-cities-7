import {useState} from 'react';
import {Link, Navigate} from 'react-router-dom';
import type {FormEvent} from 'react';
import {TestId} from '@/constants/test-id';
import {CITIES} from '@/constants/city';
import Page from '@components/page/page';
import {AppPath} from '@router/paths';
import Spinner from '@components/spinner/spinner';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {selectAuthorizationStatus, selectIsSigningIn, selectLoginError} from '@/store/selectors';
import {login} from '@/store/auth-actions';
import {changeCity, fetchOffers} from '@/store/action';

const PASSWORD_PATTERN = '(?=.*[a-zA-Z])(?=.*[0-9])[a-zA-Z\\P{L}]+';

function LoginPage() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthorizationStatus);
  const isSubmitting = useAppSelector(selectIsSigningIn);
  const error = useAppSelector(selectLoginError);

  const [suggestedCity] = useState(() => CITIES[Math.floor(Math.random() * CITIES.length)]);

  function handleCityClick() {
    dispatch(changeCity(suggestedCity));
  }

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const values = new FormData(event.currentTarget);
    const email = String(values.get('email') ?? '').trim();
    const password = String(values.get('password') ?? '');

    const result = await dispatch(login({email, password}));

    if (login.fulfilled.match(result)) {
      void dispatch(fetchOffers());
    }
  }

  if (status === 'unknown') {
    return <Page><Spinner /></Page>;
  }

  if (status === 'authorized') {
    return <Navigate to={AppPath.Main} replace />;
  }

  return (
    <Page className="page page--gray page--login">
      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form
              className="login__form form"
              onSubmit={(event) => void handleLoginSubmit(event)}
              aria-busy={isSubmitting}
              aria-describedby={error ? 'login-error' : undefined}
            >
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-email">E-mail</label>
                <input
                  className="login__input form__input"
                  id="login-email"
                  data-testid={TestId.EmailInput}
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Email"
                  disabled={isSubmitting}
                  required
                />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-password">Password</label>
                <input
                  className="login__input form__input"
                  id="login-password"
                  data-testid={TestId.PasswordInput}
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  pattern={PASSWORD_PATTERN}
                  title="Use English letters only (A–Z, a–z). Include at least one letter and one digit (0–9)."
                  placeholder="Password"
                  disabled={isSubmitting}
                  required
                />
              </div>
              <button data-testid={TestId.LoginSubmit} className="login__submit form__submit button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </button>
              {error && <p id="login-error" role="alert">{error}</p>}
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link data-testid={TestId.SuggestedCity} className="locations__item-link" to={AppPath.Main} onClick={handleCityClick}>
                <span>{suggestedCity}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </Page>
  );
}

export default LoginPage;

