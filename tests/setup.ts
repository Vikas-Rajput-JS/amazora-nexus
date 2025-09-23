// Test setup file

// Mock console methods in tests to reduce noise
if (process.env['NODE_ENV'] === 'test') {
  console.log = jest.fn();
  console.warn = jest.fn();
  console.error = jest.fn();
}
