import { renderHook, act } from '@testing-library/react';
import { useLiveOperations } from '../useLiveOperations';

// Mock Socket.io client
jest.mock('@/lib/socket', () => ({
  getSocket: jest.fn(() => ({
    connected: true,
    on: jest.fn(),
    off: jest.fn(),
  })),
}));

// Mock QueryClient
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: jest.fn(() => ({
    invalidateQueries: jest.fn(),
  })),
}));

// Mock Sonner Toast
jest.mock('sonner', () => ({
  toast: {
    info: jest.fn(),
  },
}));

describe('useLiveOperations Hook', () => {
  it('initializes with connected socket state', () => {
    const { result } = renderHook(() => useLiveOperations());

    expect(result.current.isConnected).toBe(true);
    expect(result.current.isSimulatorActive).toBe(false);
  });

  it('allows updating simulator active state', () => {
    const { result } = renderHook(() => useLiveOperations());

    act(() => {
      result.current.setIsSimulatorActive(true);
    });

    expect(result.current.isSimulatorActive).toBe(true);
  });
});
