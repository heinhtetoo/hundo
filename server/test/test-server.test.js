const { testServer } = require('../src/test/test-server');

describe('test server', () => {
  it('listens on 127.0.0.1 only', () => {
    expect(testServer.address().address).toBe('127.0.0.1');
  });
});
