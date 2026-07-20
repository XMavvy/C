const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 3001; 

app.use(cors());
app.use(express.json());

// Connessione al database NoSQL
mongoose.connect('mongodb://127.0.0.1:27017/tweb_anime_db')
    .then(() => console.log('Connesso con successo a MongoDB!'))
    .catch(err => console.error('Errore di connessione a MongoDB:', err));

// Definiamo lo Schema per poter interrogare la collezione dei profili
const profileSchema = new mongoose.Schema({
    username: String,
    gender: String,
    birthday: String,
    location: String,
    joined: String,
    watching: Number,
    completed: Number,
    on_hold: Number,
    dropped: Number,
    plan_to_watch: Number
});

const Profile = mongoose.model('Profile', profileSchema);

// Nuova rotta per leggere i profili
app.get('/api/profiles', async (req, res) => {
    try {
        // Limitiamo a 100 risultati per evitare di appesantire il browser durante i test
        const profiles = await Profile.find().limit(100);
        res.json(profiles);
    } catch (error) {
        console.error("Errore nel recupero dei profili:", error.message);
        res.status(500).json({ error: "Errore interno del server MongoDB" });
    }
});

app.listen(PORT, () => {
    console.log(`Server MongoDB in ascolto sulla porta ${PORT}`);
});