exports.notFound = (req, res) => {
	res.status(404).end();
};

exports.internalError = (err, req, res, next) => {
	if (res.headersSent) return next(err);

	const status = err.status || err.statusCode;
	if (status >= 400 && status < 500 && (err.expose || err instanceof URIError)) {
		console.warn(`[${status}] ${err.type || err.name}: ${req.method} - ${req.ip}`);
		return res.status(status).end();
	}

	res.status(500).end();
	console.error(err);
};