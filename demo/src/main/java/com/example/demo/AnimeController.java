package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/anime")
@CrossOrigin(origins = "*") // Permette al server Express e al frontend di fare richieste senza essere bloccati
public class AnimeController {

    @Autowired
    private AnimeDetailsRepository repository;

    // Endpoint di test per verificare che l'API sia online
    @GetMapping("/status")
    public String checkStatus() {
        return "Il server Spring Boot è online e pronto a ricevere richieste!";
    }

    // Endpoint principale che restituisce i dati degli anime
    @GetMapping
    public List<AnimeDetails> getAllAnime() {
        return repository.findAll();
    }
}