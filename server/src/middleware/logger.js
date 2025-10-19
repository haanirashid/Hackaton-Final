const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

// Create a write stream for access logs
const accessLogStream = fs.createWriteStream(
  path.join(__dirname, '../../logs/access.log'),
  { flags: 'a' }
);

// Custom token for request body (for debugging)
morgan.token('body', (req) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    return JSON.stringify(req.body);
  }
  return '';
});

// Custom format
const format = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms :body';

const morganMiddleware = morgan(format, {
  stream: accessLogStream,
  skip: (req, res) => process.env.NODE_ENV === 'test'
});

module.exports = morganMiddleware;