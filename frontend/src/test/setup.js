import '@testing-library/jest-dom';

// Mock socket.io-client globally
vi.mock('socket.io-client', () => {
  const socket = {
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    connect: vi.fn(),
    disconnect: vi.fn(),
    id: 'mock-socket-id',
  };
  return {
    default: vi.fn(() => socket),
    io: vi.fn(() => socket),
  };
});

// Suppress console errors in tests (optional)
// Comment out if you want to see them
const originalConsoleError = console.error;
console.error = (...args) => {
  if (
    typeof args[0] === 'string' &&
    args[0].includes('Warning: ReactDOM.render is no longer supported')
  ) {
    return;
  }
  originalConsoleError.call(console, ...args);
};

// Clean up after each test
beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.clearAllMocks();
});

