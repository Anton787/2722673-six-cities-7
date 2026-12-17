import {TestId} from '@/constants/test-id';
import {getRatingWidth} from '@/utils/get-rating-width';
import type {Review} from '@/types/offer';

type ReviewItemProps = {
  review: Review;
};

function ReviewItem({review}: ReviewItemProps) {
  return (
    <li className="reviews__item" data-testid={TestId.Review}>
      <div className="reviews__user user">
        <div className="reviews__avatar-wrapper user__avatar-wrapper">
          <img
            className="reviews__avatar user__avatar"
            src={review.user.avatarUrl}
            width="54"
            height="54"
            alt={review.user.name}
          />
        </div>
        <span className="reviews__user-name" data-testid={TestId.ReviewAuthor}>{review.user.name}</span>
      </div>
      <div className="reviews__info">
        <div className="reviews__rating rating">
          <div className="reviews__stars rating__stars">
            <span style={{width: getRatingWidth(review.rating)}}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <p className="reviews__text" data-testid={TestId.ReviewComment}>{review.comment}</p>
        <time className="reviews__time" dateTime={review.date} data-testid={TestId.ReviewDate}>
          {new Date(review.date).toLocaleDateString('en-US', {month: 'long', year: 'numeric'})}
        </time>
      </div>
    </li>
  );
}

export default ReviewItem;
