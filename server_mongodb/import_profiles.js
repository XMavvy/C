const mongoose = require('mongoose');
const fs = require('fs');
const csv = require('csv-parser');

// 1. Definiamo il Modello (Schema) basato sulle tue intestazioni
const profileSchema = new mongoose.Schema({
    username: String,
    gender: String,
    birthday: String, // Mantenuto come stringa per evitare errori se le date nel CSV sono malformate
    location: String,
    joined: String,
    watching: Number,
    completed: Number,
    on_hold: Number,
    dropped: Number,
    plan_to_watch: Number
});

const Profile = mongoose.model('Profile', profileSchema);

// 2. Connessione e Importazione
mongoose.connect('mongodb://127.0.0.1:27017/tweb_anime_db')
    .then(async () => {
        console.log('Connesso a MongoDB. Controllo dei dati esistenti...');
        
        const count = await Profile.countDocuments();
        if (count > 0) {
            console.log(`Trovati ${count} profili già presenti. Importazione saltata.`);
            process.exit();
        }

        console.log('Inizio lettura di profiles.csv...');

        let batch = [];
        let totalInserted = 0;

        // Attenzione al percorso: ".." serve ad uscire da server_mongodb e rientrare in datasets
        const stream = fs.createReadStream('../datasets/profiles.csv').pipe(csv());

        stream.on('data', async (data) => {
            batch.push({
                username: data.username,
                gender: data.gender,
                birthday: data.birthday,
                location: data.location,
                joined: data.joined,
                // Assicuriamoci che i numeri vengano salvati come numeri veri e propri
                watching: parseInt(data.watching) || 0,
                completed: parseInt(data.completed) || 0,
                on_hold: parseInt(data.on_hold) || 0,
                dropped: parseInt(data.dropped) || 0,
                plan_to_watch: parseInt(data.plan_to_watch) || 0
            });

            // Ogni 1000 righe, ferma la lettura, salva nel database e poi riprendi
            if (batch.length >= 1000) {
                stream.pause();
                await Profile.insertMany(batch);
                totalInserted += batch.length;
                console.log(`Salvati ${totalInserted} profili...`);
                batch = [];
                stream.resume();
            }
        });

        stream.on('end', async () => {
            // Salva gli ultimi rimasti
            if (batch.length > 0) {
                await Profile.insertMany(batch);
                totalInserted += batch.length;
            }
            console.log(`Importazione completata con successo! Totale profili salvati: ${totalInserted}`);
            process.exit();
        });
    })
    .catch(err => {
        console.error('Errore di connessione:', err);
        process.exit(1);
    });