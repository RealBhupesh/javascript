import { renderHook } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { useAuth } from '../useAuth';

const mocks = vi.hoisted(() => {
  const getTokenBase = vi.fn();
  return {
    useAuthBase: vi.fn(() => ({ isLoaded: true, isSignedIn: true, getToken: getTokenBase })),
    getTokenBase,
  };
});

vi.mock('@clerk/react', () => {
  return {
    useAuth: mocks.useAuthBase,
  };
});

describe('useAuth', () => {
  test('returns the same getToken across renders', () => {
    const { result, rerender } = renderHook(() => useAuth());
    const firstGetToken = result.current.getToken;

    rerender();

    expect(result.current.getToken).toBe(firstGetToken);
  });

  test('returns a new object only when the base auth object changes', () => {
    const signedIn = { isLoaded: true, isSignedIn: true, getToken: mocks.getTokenBase };
    mocks.useAuthBase.mockReturnValue(signedIn);
    const { result, rerender } = renderHook(() => useAuth());
    const first = result.current;

    rerender();
    expect(result.current).toBe(first);

    mocks.useAuthBase.mockReturnValue({ ...signedIn, isSignedIn: false });
    rerender();
    expect(result.current).not.toBe(first);
    expect(result.current.isSignedIn).toBe(false);
  });
});
