require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const csv = require('csv-parser');
const Rating = require('./models/Rating');

const path = require('path');
const CSV_FILE_PATH = path.join(__dirname, '..', 'datasets', 'Ratings.csv');
const BATCH_SIZE = 5000; // Salviamo 5000 recensioni alla volta

async function importData() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connesso a MongoDB. Inizio importazione...');

    let batch = [];
    let counter = 0;

    fs.createReadStream(CSV_FILE_PATH)
        .pipe(csv())
        .on('data', (row) => {
            // Convertiamo i tipi stringa del CSV nei tipi numerici corretti
            batch.push({
                username: row.username,
                anime_id: parseInt(row.anime_id),
                status: row.status,
                score: parseInt(row.score),
                is_rewatching: parseFloat(row.is_rewatching),
                num_watched_episodes: parseInt(row.num_watched_episodes)
            });

            if (batch.length >= BATCH_SIZE) {
                // Mettiamo in pausa lo stream per dare tempo al DB di salvare
                // Questo evita di riempire la RAM
                const currentBatch = [...batch];
                batch = [];
                counter += currentBatch.length;
                
                Rating.insertMany(currentBatch)
                    .then(() => console.log(`Salvate ${counter} recensioni...`))
                    .catch(err => console.error("Errore nel batch:", err));
            }
        })
        .on('end', async () => {
            // Salva gli ultimi rimasti nel batch
            if (batch.length > 0) {
                await Rating.insertMany(batch);
                counter += batch.length;
            }
            console.log(`Importazione completata! Totale: ${counter}`);
            process.exit(0);
        });
}

importData();