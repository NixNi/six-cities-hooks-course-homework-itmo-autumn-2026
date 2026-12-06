import {fireEvent, renderHook} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {useKeydown} from './use-keydown';

describe('Hook: useKeydown', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls handler only for matching key when active', () => {
    const handler = vi.fn();
    renderHook(() => {
      useKeydown('Escape', handler, true);
    });

    fireEvent.keyDown(document, {key: 'Enter'});
    expect(handler).not.toHaveBeenCalled();

    fireEvent.keyDown(document, {key: 'Escape'});
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('supports multiple keys passed as an array', () => {
    const handler = vi.fn();
    const keys = ['ArrowUp', 'ArrowDown'] as const;

    renderHook(() => {
      useKeydown(keys, handler, true);
    });

    fireEvent.keyDown(document, {key: 'ArrowDown'});
    fireEvent.keyDown(document, {key: 'ArrowUp'});
    fireEvent.keyDown(document, {key: 'Escape'});

    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('does not subscribe when isActive is false and removes listener on deactivate and unmount', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    const removeSpy = vi.spyOn(document, 'removeEventListener');
    const handler = vi.fn();

    const {rerender, unmount} = renderHook(
      ({isActive}) => {
        useKeydown('Escape', handler, isActive);
      },
      {initialProps: {isActive: false}},
    );

    expect(addSpy).not.toHaveBeenCalledWith('keydown', expect.any(Function));

    rerender({isActive: true});
    expect(addSpy).toHaveBeenCalledWith('keydown', expect.any(Function));

    rerender({isActive: false});
    expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function));

    rerender({isActive: true});
    unmount();
    expect(removeSpy).toHaveBeenCalledTimes(2);
  });

  it('does not re-subscribe when handler identity changes and invokes latest handler', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    const firstHandler = vi.fn();
    const secondHandler = vi.fn();

    const {rerender} = renderHook(
      ({handler}) => {
        useKeydown('Escape', handler, true);
      },
      {initialProps: {handler: firstHandler}},
    );

    rerender({handler: secondHandler});

    const keydownCalls = addSpy.mock.calls.filter(([eventName]) => eventName === 'keydown');
    expect(keydownCalls).toHaveLength(1);

    fireEvent.keyDown(document, {key: 'Escape'});
    expect(firstHandler).not.toHaveBeenCalled();
    expect(secondHandler).toHaveBeenCalledTimes(1);
  });
});
