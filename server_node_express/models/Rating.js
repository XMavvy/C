const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
    username: { 
        type: String, 
        required: true,
        index: true 
    },
    anime_id: { 
        type: Number, 
        required: true,
        index: true 
    },
    status: { 
        type: String 
    },
    score: { 
        type: Number 
    },
    is_rewatching: { 
        type: Number // Nel tuo esempio è "0.0", quindi lo teniamo come Number
    },
    num_watched_episodes: { 
        type: Number 
    }
});

module.exports = mongoose.model('Rating', ratingSchema);