import {Fragment, useState} from 'react';
import type {ChangeEvent, FormEvent} from 'react';
import {TestId} from '@/constants/test-id';
import {MAX_COMMENT_LENGTH, MIN_COMMENT_LENGTH, REVIEW_RATINGS} from '@/constants/review';
import {useAppDispatch} from '@/hooks/use-app-dispatch';
import {submitReview} from '@/store/action';
import type {ReviewInput} from '@/types/offer';

type CommentFormProps = {
  offerId: string;
};

const EMPTY_REVIEW: ReviewInput = {comment: '', rating: 0};

function CommentForm({offerId}: CommentFormProps) {
  const dispatch = useAppDispatch();
  const [review, setReview] = useState(EMPTY_REVIEW);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasError, setHasError] = useState(false);
  const comment = review.comment.trim();
  const canSubmit = REVIEW_RATINGS.some(({value}) => value === review.rating)
    && comment.length >= MIN_COMMENT_LENGTH
    && review.comment.length <= MAX_COMMENT_LENGTH;

  function handleRatingChange(event: ChangeEvent<HTMLInputElement>) {
    const rating = Number(event.target.value);
    setReview((current) => ({...current, rating}));
  }

  function handleCommentChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const {value} = event.target;
    setReview((current) => ({...current, comment: value}));
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSubmit || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setHasError(false);
    const result = await dispatch(submitReview({offerId, review: {comment, rating: review.rating}}));

    if (submitReview.fulfilled.match(result)) {
      setReview(EMPTY_REVIEW);
    } else {
      setHasError(true);
    }

    setIsSubmitting(false);
  }

  return (
    <form className="reviews__form form" onSubmit={(event) => void handleFormSubmit(event)} aria-busy={isSubmitting}>
      <label className="reviews__label form__label" htmlFor="review">Your review</label>
      <div className="reviews__rating-form form__rating">
        {REVIEW_RATINGS.map(({value, title}) => (
          <Fragment key={value}>
            <input
              className="form__rating-input visually-hidden"
              name="rating"
              value={value}
              id={`${value}-stars`}
              type="radio"
              data-testid={TestId.ReviewRating}
              disabled={isSubmitting}
              checked={review.rating === value}
              onChange={handleRatingChange}
            />
            <label htmlFor={`${value}-stars`} className="reviews__rating-label form__rating-label" title={title}>
              <svg className="form__star-image" width="37" height="33">
                <use xlinkHref="#icon-star" />
              </svg>
            </label>
          </Fragment>
        ))}
      </div>
      <textarea
        value={review.comment}
        disabled={isSubmitting}
        onChange={handleCommentChange}
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        data-testid={TestId.ReviewText}
        placeholder="Tell how was your stay, what you like and what can be improved"
      />
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set <span className="reviews__star">rating</span> and describe your stay with at least{' '}
          <b className="reviews__text-amount">{MIN_COMMENT_LENGTH} characters</b>.
        </p>
        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={!canSubmit || isSubmitting}
          data-testid={TestId.ReviewSubmit}
        >
          {isSubmitting ? 'Submitting…' : 'Submit'}
        </button>
      </div>
      {hasError && <p role="alert">Could not submit your review. Please try again.</p>}
    </form>
  );
}

export default CommentForm;
