const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dns = require('dns');
const urlParser = require('url');

const app = express();
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static('public'));

// Almacenamiento temporal en memoria
let urlDatabase = {};
let idCounter = 1;

// Página principal
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// POST para crear short URL
app.post('/api/shorturl', (req, res) => {
  const originalUrl = req.body.url;

  // Validar formato básico
  const urlObj = urlParser.parse(originalUrl);

  if (!/^https?:\/\//i.test(originalUrl) || !urlObj.hostname) {
    return res.json({ error: 'invalid url' });
  }

  // Verificar que el dominio exista
  dns.lookup(urlObj.hostname, (err) => {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    const short_url = idCounter++;
    urlDatabase[short_url] = originalUrl;

    res.json({
      original_url: originalUrl,
      short_url
    });
  });
});

// GET para redirigir
app.get('/api/shorturl/:short_url', (req, res) => {
  const short_url = parseInt(req.params.short_url);
  const originalUrl = urlDatabase[short_url];

  if (originalUrl) {
    return res.redirect(originalUrl);
  } else {
    return res.json({ error: 'No short URL found for the given input' });
  }
});

// Iniciar servidor
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Servidor corriendo en el puerto ${port}`);
});
