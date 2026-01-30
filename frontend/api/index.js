const serverless = require('serverless-http');
// require the server from the copied backend code
const app = require('./backend/server');

module.exports = serverless(app);
