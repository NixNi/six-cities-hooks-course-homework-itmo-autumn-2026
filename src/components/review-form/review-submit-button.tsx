import {useFormStatus} from 'react-dom';

interface ReviewSubmitButtonProps {
  isValid: boolean;
}

function ReviewSubmitButton({isValid}: ReviewSubmitButtonProps) {
  const {pending} = useFormStatus();

  return (
    <button
      className="button review-form__submit"
      type="submit"
      disabled={!isValid || pending}
    >
      {pending ? 'Submitting...' : 'Submit'}
    </button>
  );
}

export default ReviewSubmitButton;
