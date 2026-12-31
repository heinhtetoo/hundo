const http = require('node:http');
const { app } = require('../app');

const testServer = http.createServer(app);

function startTestServer() {
  return new Promise((resolve, reject) => {
    testServer.once('error', reject);
    testServer.listen(0, '127.0.0.1', () => {
      testServer.off('error', reject);
      resolve();
    });
  });
}

function stopTestServer() {
  return new Promise((resolve, reject) => {
    testServer.close((error) => (error ? reject(error) : resolve()));
    testServer.closeAllConnections();
  });
}

module.exports = { testServer, startTestServer, stopTestServer };
