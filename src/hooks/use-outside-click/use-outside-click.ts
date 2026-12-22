import {useEffect, useEffectEvent} from 'react';
import type {RefObject} from 'react';

export function useOutsideClick(
  ref: RefObject<HTMLElement | null>,
  handler: () => void,
  isActive: boolean,
): void {
  const onOutsideClick = useEffectEvent(() => {
    handler();
  });

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const handleMouseDown = (event: MouseEvent) => {
      const element = ref.current;
      if (element === null) {
        return;
      }

      if (event.target instanceof Node && element.contains(event.target)) {
        return;
      }

      onOutsideClick();
    };

    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [ref, isActive]);
}
