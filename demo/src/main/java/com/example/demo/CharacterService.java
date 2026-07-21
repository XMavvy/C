package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

@Service
public class CharacterService {

    @Autowired
    private CharacterRepository characterRepository;

    // Metodo preesistente per la lista generale
    public Page<Character> getAllCharacters(Pageable pageable) {
        return characterRepository.findAll(pageable);
    }

    // NUOVO: Metodo per recuperare i personaggi in base all'ID dell'anime
    public List<Character> getCharactersByAnimeId(Long animeId) {
        return characterRepository.findCharactersByAnimeId(animeId);
    }
}