const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const { engine } = require('express-handlebars');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();
const PORT = 3000;

// --- CONFIGURAZIONE MIDDLEWARE ---
app.use(cors());
app.use(express.json());
// Espone la cartella "public" per file statici come CSS personalizzati o immagini
app.use(express.static(path.join(__dirname, 'public')));

// --- CONFIGURAZIONE HANDLEBARS ---
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// --- CONFIGURAZIONE SWAGGER (Documentazione API) ---
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Anime Database - Main API Gateway',
            version: '1.0.0',
            description: 'API Gateway centrale per il progetto TWEB. Inoltra le richieste ai server Spring Boot e MongoDB.',
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
                description: 'Main Node.js Express Server'
            }
        ]
    },
    apis: ['./server.js'], // Legge i commenti JSDoc direttamente in questo file
};
const swaggerDocs = swaggerJsdoc(swaggerOptions);
// Rotta per visualizzare la UI di Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));


// --- ROTTE DEL FRONTEND (HANDLEBARS) ---

/**
 * Rotta principale del sito Web.
 * Renderizza la vista Handlebars 'home'.
 */
app.get('/', (req, res) => {
    // Carica il template views/home.handlebars
    res.render('home', { title: 'Anime Database - TWEB Project' });
});


// --- ROTTE API (PROXY VERSO I MICROSERVIZI) ---

/**
 * @swagger
 * /api/anime:
 * get:
 * summary: Recupera la lista degli anime
 * description: Inoltra la richiesta al server Spring Boot per ottenere gli anime paginati.
 * parameters:
 * - in: query
 * name: page
 * schema:
 * type: integer
 * description: Numero della pagina (inizia da 0)
 * - in: query
 * name: size
 * schema:
 * type: integer
 * description: Numero di elementi per pagina
 * responses:
 * 200:
 * description: Lista di anime ottenuta con successo.
 * 500:
 * description: Errore di comunicazione con Spring Boot.
 */
app.get('/api/anime', async (req, res) => {
    try {
        // Estraiamo i parametri di paginazione, usando dei fallback di default
        const page = req.query.page || 0;
        const size = req.query.size || 20;

        const response = await axios.get(`http://127.0.0.1:8080/api/anime?page=${page}&size=${size}`);
        res.json(response.data);
    } catch (error) {
        console.error("Errore di comunicazione con Spring Boot (Anime):", error.message);
        res.status(500).json({ error: "Impossibile recuperare i dati dal backend Java" });
    }
});

/**
 * @swagger
 * /api/characters:
 * get:
 * summary: Recupera la lista dei personaggi
 * description: Inoltra la richiesta al server Spring Boot per ottenere i personaggi paginati.
 * parameters:
 * - in: query
 * name: page
 * schema:
 * type: integer
 * description: Numero della pagina (inizia da 0)
 * - in: query
 * name: size
 * schema:
 * type: integer
 * description: Numero di elementi per pagina
 * responses:
 * 200:
 * description: Lista di personaggi ottenuta con successo.
 * 500:
 * description: Errore di comunicazione con Spring Boot.
 */
app.get('/api/characters', async (req, res) => {
    try {
        const page = req.query.page || 0;
        const size = req.query.size || 20;

        const response = await axios.get(`http://127.0.0.1:8080/api/characters?page=${page}&size=${size}`);
        res.json(response.data);
    } catch (error) {
        console.error("Errore di comunicazione con Spring Boot (Characters):", error.message);
        res.status(500).json({ error: "Errore nel recupero dei dati dei personaggi dal server Java" });
    }
});

/**
 * @swagger
 * /api/profiles:
 * get:
 * summary: Recupera i profili utente
 * description: Inoltra la richiesta al microservizio Express/MongoDB.
 * responses:
 * 200:
 * description: Lista dei profili utente.
 * 500:
 * description: Errore di comunicazione con il server MongoDB.
 */
app.get('/api/profiles', async (req, res) => {
    try {
        const response = await axios.get('http://127.0.0.1:3001/api/profiles');
        res.json(response.data);
    } catch (error) {
        console.error("Errore di comunicazione con il server MongoDB (Profiles):", error.message);
        res.status(500).json({ error: "Impossibile recuperare i dati dal backend MongoDB" });
    }
});

// --- AVVIO DEL SERVER ---
app.listen(PORT, () => {
    console.log(`Main Server Express in ascolto sulla porta ${PORT}`);
    console.log(`- Pagina Web disponibile su: http://localhost:${PORT}`);
    console.log(`- Documentazione API Swagger su: http://localhost:${PORT}/api-docs`);
});