import '@testing-library/jest-dom';

// React act environment
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

// Clean up localStorage between tests
beforeEach(() => {
  localStorage.clear();
});
