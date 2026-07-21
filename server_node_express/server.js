const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const { engine } = require('express-handlebars');
const swaggerUi = require('swagger-ui-express');

const app = express();
const PORT = 3000;

// --- CONFIGURAZIONE MIDDLEWARE ---
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- CONFIGURAZIONE HANDLEBARS ---
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

const swaggerDocument = {
    openapi: '3.0.0',
    info: {
        title: 'Anime Database - Main API Gateway',
        version: '1.0.0',
        description: 'API Gateway centrale per il progetto TWEB. Inoltra le richieste ai server Spring Boot e MongoDB.'
    },
    servers: [
        { url: `http://localhost:${PORT}`, description: 'Main Node.js Express Server' }
    ],
    paths: {
        '/api/anime': {
            get: {
                summary: 'Recupera la lista degli anime',
                description: 'Inoltra la richiesta al server Spring Boot per ottenere gli anime paginati.',
                parameters: [
                    { in: 'query', name: 'page', schema: { type: 'integer' }, description: 'Numero della pagina (inizia da 0)' },
                    { in: 'query', name: 'size', schema: { type: 'integer' }, description: 'Numero di elementi per pagina' }
                ],
                responses: {
                    '200': { description: 'Lista di anime ottenuta con successo.' },
                    '500': { description: 'Errore di comunicazione con Spring Boot.' }
                }
            }
        },
        '/api/characters': {
            get: {
                summary: 'Recupera la lista dei personaggi',
                description: 'Inoltra la richiesta al server Spring Boot.',
                parameters: [
                    { in: 'query', name: 'page', schema: { type: 'integer' }, description: 'Numero della pagina (inizia da 0)' },
                    { in: 'query', name: 'size', schema: { type: 'integer' }, description: 'Numero di elementi per pagina' }
                ],
                responses: {
                    '200': { description: 'Lista di personaggi ottenuta con successo.' },
                    '500': { description: 'Errore di comunicazione con Spring Boot.' }
                }
            }
        },
        '/api/profiles': {
            get: {
                summary: 'Recupera i profili utente',
                description: 'Inoltra la richiesta al microservizio Express/MongoDB.',
                responses: {
                    '200': { description: 'Lista dei profili utente.' },
                    '500': { description: 'Errore di comunicazione con il server MongoDB.' }
                }
            }
        }
    }
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// --- ROTTE DEL FRONTEND (HANDLEBARS) ---
app.get('/', (req, res) => {
    res.render('home', { title: 'Anime Database - TWEB Project' });
});

// --- ROTTE API (PROXY VERSO I MICROSERVIZI) ---
app.get('/api/anime', async (req, res) => {
    try {
        const page = req.query.page || 0;
        const size = req.query.size || 20;
        const response = await axios.get(`http://127.0.0.1:8080/api/anime?page=${page}&size=${size}`);
        res.json(response.data);
    } catch (error) {
        console.error("Errore di comunicazione con Spring Boot (Anime):", error.message);
        res.status(500).json({ error: "Impossibile recuperare i dati dal backend Java" });
    }
});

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

app.get('/api/profiles', async (req, res) => {
    try {
        const response = await axios.get('http://127.0.0.1:3001/api/profiles');
        res.json(response.data);
    } catch (error) {
        console.error("Errore di comunicazione con il server MongoDB (Profiles):", error.message);
        res.status(500).json({ error: "Impossibile recuperare i dati dal backend MongoDB" });
    }
});

/**
 * Rotta per la pagina di dettaglio di un singolo anime.
 * Aggrega i dati statici di Spring Boot e i dati dinamici di MongoDB.
 */
app.get('/anime/:id', async (req, res) => {
    const animeId = req.params.id;

    try {
        // Eseguiamo le chiamate concorrenti con Axios verso i due microservizi
        // 1. Dati statici dell'anime da Spring Boot (PostgreSQL)
        // 2. Dati dinamici (es. valutazioni/recensioni) dal server MongoDB
        const springBootRequest = axios.get(`http://127.0.0.1:8080/api/anime/${animeId}`);
        const mongoDbRequest = axios.get(`http://127.0.0.1:3001/api/ratings/anime/${animeId}`).catch(() => ({ data: [] })); // Fallback se non ci sono ancora voti

        const [springBootResponse, mongoDbResponse] = await Promise.all([springBootRequest, mongoDbRequest]);

        const animeData = springBootResponse.data;
        const ratingsData = mongoDbResponse.data;

        // Calcoliamo la media dei voti ricevuti da MongoDB (se presenti)
        let averageRating = "Nessuna valutazione";
        if (ratingsData && ratingsData.length > 0) {
            const sum = ratingsData.reduce((acc, curr) => acc + (Number(curr.rating) || 0), 0);
            averageRating = (sum / ratingsData.length).toFixed(1) + " / 10";
        }

        // NUOVO: Filtriamo l'array per tenere solo le recensioni che hanno un testo vero
        const recensioniReali = ratingsData.filter(r => 
            r.reviewText && r.reviewText !== "Nessun commento lasciato dall'utente."
        );

        // Renderizziamo la pagina dei dettagli passando l'oggetto combinato
        res.render('details', {
            title: `Dettagli - ${animeData.title || animeData.name || 'Scheda'}`,
            anime: animeData,
            ratings: recensioniReali, // Passiamo le recensioni con testo
            averageRating: averageRating
        });

    } catch (error) {
        console.error("Errore nel recupero dei dettagli aggregati:", error.message);
        res.status(500).send("<h1>Errore 500</h1><p>Impossibile aggregare i dati statici e dinamici per questo anime.</p>");
    }
});

// --- AVVIO DEL SERVER ---
app.listen(PORT, () => {
    console.log(`Main Server Express in ascolto sulla porta ${PORT}`);
    console.log(`- Pagina Web disponibile su: http://localhost:${PORT}`);
    console.log(`- Documentazione API Swagger su: http://localhost:${PORT}/api-docs`);
});