
var http = require('http');
var express = require('express');
var path = require('path');
var bodyParser = require('body-parser');

var pdfmake = require('../js/index');

var app = express();

var port = process.env.PORT || 1234;
var allowedHosts = ['localhost:' + port, '127.0.0.1:' + port];

// POST /pdf runs the code it receives, so only pages of this playground may call it:
// a foreign page is stopped by the Origin check, a rebound DNS name by the Host check
app.use(function (req, res, next) {
	var origin = req.headers.origin;
	var isAllowedOrigin = !origin || allowedHosts.some(function (host) { return origin === 'http://' + host; });

	if (!allowedHosts.includes(req.headers.host) || !isAllowedOrigin) {
		res.status(403).send('Forbidden');
		return;
	}
	next();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.json({ limit: '50mb' }));

function createPdfBinary(docDefinition) {
	var fonts = {
		Roboto: {
			normal: path.join(__dirname, '..', 'examples', '/fonts/Roboto-Regular.ttf'),
			bold: path.join(__dirname, '..', 'examples', '/fonts/Roboto-Medium.ttf'),
			italics: path.join(__dirname, '..', 'examples', '/fonts/Roboto-Italic.ttf'),
			bolditalics: path.join(__dirname, '..', 'examples', '/fonts/Roboto-MediumItalic.ttf')
		},
		Cairo: {
			normal: path.join(__dirname, '..', 'examples', '/fonts/Cairo-Regular.ttf'),
			bold: path.join(__dirname, '..', 'examples', '/fonts/Cairo-Bold.ttf'),
			italics: path.join(__dirname, '..', 'examples', '/fonts/Cairo-Light.ttf'),
			bolditalics: path.join(__dirname, '..', 'examples', '/fonts/Cairo-SemiBold.ttf')
		}
	};

	pdfmake.setFonts(fonts);

	var pdf = pdfmake.createPdf(docDefinition);
	return pdf.getDataUrl();
}

app.post('/pdf', function (req, res) {
	const dd = new Function(req.body.content + '; return dd;')();

	createPdfBinary(dd).then(function (binary) {
		res.contentType('application/pdf');
		res.send(binary);
	}, function (error) {
		res.send('ERROR:' + error);
	});

});

var server = http.createServer(app);
server.listen(port, '127.0.0.1'); // never listen on the network, see the comment above

console.log('http server listening on port %d', port);
console.log('dev-playground is available at http://localhost:%d', port);
