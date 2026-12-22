import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {SortType} from '../../const';
import SortMenu from './sort-menu';

describe('Component: SortMenu', () => {
  it('is closed by default, opens on click, and selects clicked option', () => {
    const onSortChange = vi.fn();
    const {container} = render(
      <SortMenu activeSort={SortType.Popular} onSortChange={onSortChange} />,
    );

    const sortRoot = container.querySelector('.sort');
    const toggleButton = screen.getByRole('button', {name: /Sort by/});
    expect(sortRoot).not.toHaveClass('sort--opened');
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggleButton);
    expect(sortRoot).toHaveClass('sort--opened');
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('option', {name: 'Price: low to high'}));
    expect(onSortChange).toHaveBeenCalledWith(SortType.PriceAsc);
    expect(sortRoot).not.toHaveClass('sort--opened');
  });

  it('closes on outside click and Escape, keeping open on inside click', () => {
    const onSortChange = vi.fn();
    const {container} = render(
      <div>
        <SortMenu activeSort={SortType.Popular} onSortChange={onSortChange} />
        <button type="button">Outside button</button>
      </div>,
    );

    const sortRoot = container.querySelector('.sort');
    fireEvent.click(screen.getByRole('button', {name: /Sort by/}));
    expect(sortRoot).toHaveClass('sort--opened');

    fireEvent.mouseDown(screen.getByRole('option', {name: 'Popular'}));
    expect(sortRoot).toHaveClass('sort--opened');

    fireEvent.mouseDown(screen.getByRole('button', {name: 'Outside button'}));
    expect(sortRoot).not.toHaveClass('sort--opened');

    fireEvent.click(screen.getByRole('button', {name: /Sort by/}));
    expect(sortRoot).toHaveClass('sort--opened');

    fireEvent.keyDown(document, {key: 'Escape'});
    expect(sortRoot).not.toHaveClass('sort--opened');
  });

  it('navigates options with ArrowDown/ArrowUp and selects with Enter', () => {
    const onSortChange = vi.fn();
    const {container} = render(
      <SortMenu activeSort={SortType.Popular} onSortChange={onSortChange} />,
    );

    fireEvent.click(screen.getByRole('button', {name: /Sort by/}));

    fireEvent.keyDown(document, {key: 'ArrowDown'});
    fireEvent.keyDown(document, {key: 'ArrowDown'});
    expect(screen.getByRole('option', {name: 'Price: high to low'})).toHaveClass(
      'sort__option--focused',
    );

    fireEvent.keyDown(document, {key: 'ArrowUp'});
    expect(screen.getByRole('option', {name: 'Price: low to high'})).toHaveClass(
      'sort__option--focused',
    );

    fireEvent.keyDown(document, {key: 'Enter'});
    expect(onSortChange).toHaveBeenCalledWith(SortType.PriceAsc);
    expect(container.querySelector('.sort')).not.toHaveClass('sort--opened');
  });
});
