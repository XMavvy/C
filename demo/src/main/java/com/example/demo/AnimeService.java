package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AnimeService {

    @Autowired
    private AnimeDetailsRepository repository;

    public List<AnimeDetails> getAllAnime() {
        return repository.findAll();
    }
}