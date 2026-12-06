import {useCallback, useRef, useState} from 'react';
import {SORT_OPTION_LABELS, SORT_TYPE_LIST} from '../../const';
import type {SortType} from '../../const';
import {useKeydown} from '../../hooks/use-keydown/use-keydown';
import {useOutsideClick} from '../../hooks/use-outside-click/use-outside-click';

interface SortMenuProps {
  activeSort: SortType;
  onSortChange: (sortType: SortType) => void;
}

function SortMenu({activeSort, onSortChange}: SortMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleArrowDown = useCallback((event: KeyboardEvent) => {
    event.preventDefault();
    setFocusedIndex((prev) => (prev + 1) % SORT_TYPE_LIST.length);
  }, []);

  const handleArrowUp = useCallback((event: KeyboardEvent) => {
    event.preventDefault();
    setFocusedIndex((prev) => (prev - 1 + SORT_TYPE_LIST.length) % SORT_TYPE_LIST.length);
  }, []);

  const handleEnter = useCallback(
    (event: KeyboardEvent) => {
      event.preventDefault();
      const selectedSort = SORT_TYPE_LIST[focusedIndex];
      onSortChange(selectedSort);
      setIsOpen(false);
    },
    [focusedIndex, onSortChange],
  );

  useOutsideClick(containerRef, handleClose, isOpen);
  useKeydown('Escape', handleClose, isOpen);
  useKeydown('ArrowDown', handleArrowDown, isOpen);
  useKeydown('ArrowUp', handleArrowUp, isOpen);
  useKeydown('Enter', handleEnter, isOpen);

  const handleToggleClick = () => {
    setIsOpen((prev) => {
      const nextOpen = !prev;
      if (nextOpen) {
        const activeIndex = SORT_TYPE_LIST.indexOf(activeSort);
        setFocusedIndex(activeIndex >= 0 ? activeIndex : 0);
      }

      return nextOpen;
    });
  };

  const handleOptionSelect = (sortType: SortType) => {
    onSortChange(sortType);
    setIsOpen(false);
  };

  return (
    <div className={isOpen ? 'sort sort--opened' : 'sort'} ref={containerRef}>
      <span className="sort__caption" id="sort-caption">
        Sort by
      </span>
      <button
        className="sort__current"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby="sort-caption sort-current"
        onClick={handleToggleClick}
      >
        <span id="sort-current">{SORT_OPTION_LABELS[activeSort]}</span>
        <svg className="sort__arrow" aria-hidden="true">
          <use href="#icon-arrow" />
        </svg>
      </button>
      <ul className="sort__list" role="listbox" aria-labelledby="sort-caption">
        {SORT_TYPE_LIST.map((sortType, index) => {
          const isSelected = sortType === activeSort;
          const isFocused = isOpen && index === focusedIndex;
          const optionClassNames = ['sort__option'];
          if (isSelected) {
            optionClassNames.push('sort__option--active');
          }
          if (isFocused) {
            optionClassNames.push('sort__option--focused');
          }

          return (
            <li
              key={sortType}
              className={optionClassNames.join(' ')}
              role="option"
              tabIndex={-1}
              aria-selected={isSelected}
              onClick={() => {
                handleOptionSelect(sortType);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleOptionSelect(sortType);
                }
              }}
            >
              {SORT_OPTION_LABELS[sortType]}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default SortMenu;
