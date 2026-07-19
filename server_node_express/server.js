const express = require('express');
const cors = require('cors');
const axios = require('axios'); // Importiamo Axios per le chiamate HTTP

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Rotta di test base
app.get('/', (req, res) => {
    res.send('Main Server in Node.js è online e funzionante!');
});

// Nuova rotta proxy verso Spring Boot per gli Anime
app.get('/api/anime', async (req, res) => {
    try {
        // Node.js fa una richiesta GET al server Java (assumendo che giri sulla porta 8080)
        const response = await axios.get('http://127.0.0.1:8080/api/anime');
        
        // Invia i dati ricevuti da Java al client
        res.json(response.data);
    } catch (error) {
        console.error("Errore di comunicazione con Spring Boot:", error.message);
        res.status(500).json({ error: "Impossibile recuperare i dati dal backend Java" });
    }
});

// Nuova rotta proxy verso Spring Boot per i Characters
app.get('/api/characters', async (req, res) => {
    try {
        const response = await axios.get('http://127.0.0.1:8080/api/characters');
        res.json(response.data);
    } catch (error) {
        console.error("Errore di comunicazione con Spring Boot:", error.message);
        res.status(500).json({ error: "Errore nel recupero dei dati dei personaggi dal server Java" });
    }
});

app.listen(PORT, () => {
    console.log(`Main Server in ascolto sulla porta ${PORT}`);
});

// Nuova rotta proxy verso il microservizio MongoDB per i Profiles
app.get('/api/profiles', async (req, res) => {
    try {
        // Il Main Server reindirizza la richiesta al server MongoDB sulla porta 3001
        const response = await axios.get('http://127.0.0.1:3001/api/profiles');
        res.json(response.data);
    } catch (error) {
        console.error("Errore di comunicazione con il server MongoDB:", error.message);
        res.status(500).json({ error: "Impossibile recuperare i dati dal backend MongoDB" });
    }
});