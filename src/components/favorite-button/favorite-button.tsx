import {useOptimisticFavorite} from '../../hooks/use-optimistic-favorite/use-optimistic-favorite';

interface FavoriteButtonProps {
  offerId: string;
  isFavorite: boolean;
  className: string;
}

function FavoriteButton({offerId, isFavorite, className}: FavoriteButtonProps) {
  const {isFavorite: optimisticFavorite, toggleFavorite} = useOptimisticFavorite(
    offerId,
    isFavorite,
  );
  const buttonClassName = optimisticFavorite
    ? `bookmark ${className} bookmark--active`
    : `bookmark ${className}`;
  const label = optimisticFavorite ? 'Remove from favorites' : 'Add to favorites';

  return (
    <button
      className={buttonClassName}
      type="button"
      aria-pressed={optimisticFavorite}
      onClick={toggleFavorite}
    >
      <svg aria-hidden="true">
        <use href="#icon-bookmark" />
      </svg>
      <span className="visually-hidden">{label}</span>
    </button>
  );
}

export default FavoriteButton;
