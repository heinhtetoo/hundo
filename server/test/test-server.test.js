const { readdir, readFile } = require('node:fs/promises');
const path = require('node:path');
const { testServer } = require('../src/test/test-server');

const APP_MODULE_PATH = ['src', 'app'].join('/');

describe('test server', () => {
  it('listens on 127.0.0.1 only', () => {
    expect(testServer.address().address).toBe('127.0.0.1');
  });

  it('is the only way test files reach the app', async () => {
    const fileNames = (await readdir(__dirname)).filter((fileName) =>
      fileName.endsWith('.test.js'),
    );
    const importingApp = [];
    for (const fileName of fileNames) {
      const source = await readFile(path.join(__dirname, fileName), 'utf8');
      if (source.includes(APP_MODULE_PATH)) importingApp.push(fileName);
    }

    expect(importingApp).toEqual([]);
  });
});
