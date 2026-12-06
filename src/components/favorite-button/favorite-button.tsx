import {useEffect, useRef} from 'react';
import {useNavigate} from 'react-router-dom';
import {AppPath} from '@router/paths';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {changeFavorite, fetchFavorites} from '@/store/favorite-actions';
import {selectAuthorizationStatus, selectFavoriteChange, selectFavoriteIds, selectFavoritesStatus} from '@/store/selectors';

type FavoriteButtonProps = {
  offerId: string;
  variant: 'place-card' | 'offer';
};

const FAVORITE_DEBOUNCE_MS = 300;

function FavoriteButton({offerId, variant}: FavoriteButtonProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorization = useAppSelector(selectAuthorizationStatus);
  const favoritesStatus = useAppSelector(selectFavoritesStatus);
  const changeStatus = useAppSelector((state) => selectFavoriteChange(state, offerId));
  const isFavorite = useAppSelector((state) => selectFavoriteIds(state).has(offerId));
  const className = `${variant}__bookmark-button`;
  const isOffer = variant === 'offer';
  const pendingClick = useRef<AbortController | null>(null);

  useEffect(() => () => pendingClick.current?.abort(), [authorization, offerId, favoritesStatus]);

  function handleFavoriteClick() {
    if (authorization !== 'authorized') {
      navigate(AppPath.login);
      return;
    }

    if (favoritesStatus !== 'success') {
      void dispatch(fetchFavorites());
      return;
    }

    pendingClick.current?.abort();

    const controller = new AbortController();
    pendingClick.current = controller;
    const timer = window.setTimeout(() => {
      pendingClick.current = null;
      void dispatch(changeFavorite({offerId, isFavorite: !isFavorite}));
    }, FAVORITE_DEBOUNCE_MS);

    controller.signal.addEventListener('abort', () => window.clearTimeout(timer), {once: true});
  }

  return (
    <>
      <button
        className={`${className}${isFavorite ? ` ${className}--active` : ''} button`}
        type="button"
        aria-pressed={isFavorite}
        disabled={authorization === 'unknown' || favoritesStatus === 'loading' || changeStatus === 'loading'}
        onClick={handleFavoriteClick}
      >
        <svg className={`${variant}__bookmark-icon`} width={isOffer ? 31 : 18} height={isOffer ? 33 : 19}>
          <use xlinkHref="#icon-bookmark" />
        </svg>
        <span className="visually-hidden">{isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
      </button>
      {changeStatus === 'error' && <span role="alert">Could not update favorites. Please try again.</span>}
    </>
  );
}

export default FavoriteButton;
