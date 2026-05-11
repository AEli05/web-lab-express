export default function (express, bodyParser, createReadStream, crypto, http) {
    const app = express();
    const LOGIN = 'anastas_eliz';

    app.use((req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,OPTIONS,DELETE');
        res.setHeader('Access-Control-Allow-Headers', '*');
        if (req.method === 'OPTIONS') {
            return res.sendStatus(204);
        }
        next();
    });

    app.use(bodyParser.urlencoded({ extended: true }));
    app.use(bodyParser.json());

    app.use((req, res, next) => {
        if (req.path.length > 1 && !req.path.endsWith('/')) {
            const query = req.url.slice(req.path.length);
            return res.redirect(301, req.path + '/' + query);
        }
        next();
    });

    app.get('/login/', (req, res) => {
        res.type('text/plain').send(LOGIN);
    });

    app.get('/code/', (req, res) => {
        const filePath = import.meta.url.substring(7);
        res.type('text/plain');
        createReadStream(filePath).pipe(res);
    });

    app.get('/sha1/:input/', (req, res) => {
        const hash = crypto.createHash('sha1').update(req.params.input).digest('hex');
        res.type('text/plain').send(hash);
    });

    const handleReq = (req, res) => {
        const addr = req.method === 'GET' ? req.query.addr : (req.body && req.body.addr);
        if (!addr) {
            return res.status(400).type('text/plain').send('addr is required');
        }
        http.get(addr, (response) => {
            let data = '';
            response.setEncoding('utf8');
            response.on('data', (chunk) => { data += chunk; });
            response.on('end', () => {
                res.type('text/plain').send(data);
            });
        }).on('error', (err) => {
            res.status(500).type('text/plain').send(err.message);
        });
    };

    app.get('/req/', handleReq);
    app.post('/req/', handleReq);

    app.all(/.*/, (req, res) => {
        res.type('text/plain').send(LOGIN);
    });

    return app;
}
