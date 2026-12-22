const morgan = require('morgan');

morgan.token('route', req => typeof req.route?.path === 'string' ? req.route.path : '-');

module.exports = morgan('[:status :method :response-time ms] :route :user-agent :remote-addr ":referrer"');
