package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

@RestController
@RequestMapping("/api/characters")
@CrossOrigin(origins = "*") // Necessario per evitare errori CORS quando chiami da Node.js/Browser
public class CharacterController {

    @Autowired
    private CharacterService characterService;

    @GetMapping
    public Page<Character> getAllCharacters(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        // Passiamo la richiesta di paginazione al Service
        return characterService.getAllCharacters(PageRequest.of(page, size));
    }
}