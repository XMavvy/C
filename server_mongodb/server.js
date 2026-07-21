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

// --- MODELLO RATINGS (RECENSIONI) ---
const ratingSchema = new mongoose.Schema({
    user_id: { type: Number, required: true },
    anime_id: { type: Number, required: true }, 
    rating: { type: Number, required: true },
    reviewText: { type: String }
}, { strict: false }); // <-- Questo comando disattiva il blocco delle colonne non dichiarate
// Forza la lettura sulla collezione "Ratings"
const Rating = mongoose.model('rating', ratingSchema, 'ratings');

// --- ROTTA PER RECUPERARE LE RECENSIONI DI UN ANIME ---
app.get('/api/ratings/anime/:id', async (req, res) => {
    try {
        // L'ID dell'URL è una stringa, lo convertiamo in numero per farlo combaciare col DB
        const idDaCercare = Number(req.params.id);
        
        // Cerchiamo usando la colonna esatta anime_id
        const ratingsDB = await Rating.find({ anime_id: idDaCercare });
        
        // Rinominiamo le chiavi al volo per non dover modificare il frontend in Handlebars
        const ratingsFormattati = ratingsDB.map(r => ({
            userId: r.user_id,
            rating: r.score || 0, 
            reviewText: r.reviewText
        }));

        res.json(ratingsFormattati);
    } catch (error) {
        console.error("Errore nel recupero delle recensioni:", error);
        res.status(500).json({ error: "Errore interno del server MongoDB" });
    }
});

app.listen(PORT, () => {
    console.log(`Server MongoDB in ascolto sulla porta ${PORT}`);
});