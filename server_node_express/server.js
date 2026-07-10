//Il punto di ingresso del server Node.js, che si occupa di stabilire la connessione con MongoDB e avviare Express.

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// Connessione a MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connesso con successo a MongoDB'))
    .catch(err => console.error('Errore di connessione a MongoDB:', err));

// Rotta di test per verificare che il server sia online
app.get('/status', (req, res) => {
    res.json({ status: 'Server online', database: 'MongoDB collegato' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server Express in ascolto sulla porta ${PORT}`);
});