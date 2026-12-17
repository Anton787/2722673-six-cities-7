import {useNavigate} from 'react-router-dom';
import {TestId} from '@/constants/test-id';
import {AppPath} from '@router/paths';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {useAppSelector} from '@/hooks/use-app-selector';
import {toggleFavorite} from '@/store/favorite-actions';
import {selectAuthorizationStatus, selectFavoriteChange, selectFavoriteIds, selectFavoritesStatus} from '@/store/selectors';

type FavoriteButtonProps = {
  offerId: string;
  variant: 'place-card' | 'offer';
};

function FavoriteButton({offerId, variant}: FavoriteButtonProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorization = useAppSelector(selectAuthorizationStatus);
  const favoritesStatus = useAppSelector(selectFavoritesStatus);
  const changeStatus = useAppSelector((state) => selectFavoriteChange(state, offerId));
  const isFavorite = useAppSelector((state) => selectFavoriteIds(state).has(offerId));
  const className = `${variant}__bookmark-button`;
  const isOffer = variant === 'offer';
  function handleFavoriteClick() {
    if (authorization !== 'authorized') {
      navigate(AppPath.Login);
      return;
    }

    dispatch(toggleFavorite({offerId, isFavorite: !isFavorite}));
  }

  return (
    <>
      <button
        className={`${className}${isFavorite ? ` ${className}--active` : ''} button`}
        type="button"
        data-testid={TestId.FavoriteButton}
        aria-pressed={isFavorite}
        disabled={authorization === 'unknown' || (authorization === 'authorized' && favoritesStatus !== 'success') || changeStatus === 'loading'}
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
