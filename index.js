// Load .env if present; in Docker the variables are injected directly
try {
	process.loadEnvFile();
} catch {
	// No .env file - environment variables are provided externally
}

const express = require('express');
const { networkInterfaces } = require('node:os');
const { name, version } = require('./package.json');

// Middleware imports
const helmet = require('helmet');
const timeout = require('./middleware/timeout.js');
const logger = require('./middleware/morgan.js');
const limiter = require('./middleware/ratelimit.js');
const { notFound, internalError } = require('./middleware/errors.js');

// Network interfaces
const port = process.env.PORT;
const getLocalNetworkLinks = () => Object.values(networkInterfaces())
	.flat()
	.filter(x => x.family === 'IPv4' && !x.internal)
	.map(x => `http://${x.address}:${port}`);

// Create an Express app
const app = express();

// Middlewares
app.use(helmet());
app.use(logger);
app.use(limiter);
app.use(express.json({ limit: '4kb' }));
app.use(timeout({ ms: 35000, onTimeout: (req, res) => res.status(503).json({ success: false, status: 503, message: 'Service Unavailable' }) }));


const MainRouter = require('./routes/Index.js');
app.use(MainRouter);


// Errors
app.use(notFound);
app.use(internalError);

// Listen
app.listen(port, () => {
	const localLinks = getLocalNetworkLinks();
	console.log(`[${process.env.NODE_ENV.toUpperCase()}]: Waiting for events: ${name}/${version}`);
	console.log(`- Local  : http://127.0.0.1:${port}/discord/webhook`);
	localLinks.forEach(url => console.log(`- Network: ${url}/discord/webhook`));

	process.send?.('ready');
});