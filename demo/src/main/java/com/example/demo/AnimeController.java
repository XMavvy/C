package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/anime")
@CrossOrigin(origins = "*")
public class AnimeController {

    // Qui ora chiamiamo il Service, NON il Repository
    @Autowired
    private AnimeService animeService;

    @GetMapping("/status")
    public String checkStatus() {
        return "Il server Spring Boot è online e pronto a ricevere richieste!";
    }

    @GetMapping
    public List<AnimeDetails> getAllAnime() {
        return animeService.getAllAnime();
    }
}