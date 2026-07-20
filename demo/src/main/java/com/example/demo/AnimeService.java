package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
public class AnimeService {

    @Autowired
    private AnimeDetailsRepository repository;

    // Sostituisci List con Page e aggiungi Pageable
    public Page<AnimeDetails> getAllAnime(Pageable pageable) {
        return repository.findAll(pageable);
    }
}