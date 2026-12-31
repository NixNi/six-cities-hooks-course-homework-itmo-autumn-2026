import {fireEvent, renderHook} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {useOutsideClick} from './use-outside-click';

describe('Hook: useOutsideClick', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('calls handler only on mousedown outside target element when active', () => {
    const insideElement = document.createElement('div');
    const childElement = document.createElement('button');
    insideElement.appendChild(childElement);
    const outsideElement = document.createElement('div');
    document.body.append(insideElement, outsideElement);

    const handler = vi.fn();
    const ref = {current: insideElement};

    renderHook(() => {
      useOutsideClick(ref, handler, true);
    });

    fireEvent.mouseDown(insideElement);
    fireEvent.mouseDown(childElement);
    expect(handler).not.toHaveBeenCalled();

    fireEvent.mouseDown(outsideElement);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not subscribe when isActive is false and removes listener on deactivate and unmount', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    const removeSpy = vi.spyOn(document, 'removeEventListener');
    const element = document.createElement('div');
    document.body.appendChild(element);

    const handler = vi.fn();
    const ref = {current: element};

    const {rerender, unmount} = renderHook(
      ({isActive}) => {
        useOutsideClick(ref, handler, isActive);
      },
      {initialProps: {isActive: false}},
    );

    expect(addSpy).not.toHaveBeenCalledWith('mousedown', expect.any(Function));

    fireEvent.mouseDown(document.body);
    expect(handler).not.toHaveBeenCalled();

    rerender({isActive: true});
    expect(addSpy).toHaveBeenCalledWith('mousedown', expect.any(Function));

    rerender({isActive: false});
    expect(removeSpy).toHaveBeenCalledWith('mousedown', expect.any(Function));

    rerender({isActive: true});
    unmount();
    expect(removeSpy).toHaveBeenCalledTimes(2);
  });

  it('does not re-subscribe when handler identity changes and invokes latest handler', () => {
    const addSpy = vi.spyOn(document, 'addEventListener');
    const element = document.createElement('div');
    document.body.appendChild(element);

    const firstHandler = vi.fn();
    const secondHandler = vi.fn();
    const ref = {current: element};

    const {rerender} = renderHook(
      ({handler}) => {
        useOutsideClick(ref, handler, true);
      },
      {initialProps: {handler: firstHandler}},
    );

    rerender({handler: secondHandler});

    const mousedownCalls = addSpy.mock.calls.filter(([eventName]) => eventName === 'mousedown');
    expect(mousedownCalls).toHaveLength(1);

    fireEvent.mouseDown(document.body);
    expect(firstHandler).not.toHaveBeenCalled();
    expect(secondHandler).toHaveBeenCalledTimes(1);
  });

  it('ignores mousedown safely when ref.current is null', () => {
    const handler = vi.fn();
    const ref = {current: null};

    renderHook(() => {
      useOutsideClick(ref, handler, true);
    });

    fireEvent.mouseDown(document.body);
    expect(handler).not.toHaveBeenCalled();
  });
});
