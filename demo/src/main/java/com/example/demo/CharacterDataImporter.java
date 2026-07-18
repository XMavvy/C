package com.example.demo;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVRecord;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.io.FileReader;
import java.io.Reader;
import java.util.ArrayList;
import java.util.List;

@Component
public class CharacterDataImporter implements CommandLineRunner {

    @Autowired
    private CharacterRepository characterRepository;

    @Override
    public void run(String... args) throws Exception {
        
        // Versione base: se c'è almeno un record, salta l'importazione
        if (characterRepository.count() > 0) {
            System.out.println("Dataset Characters già presente nel database. Importazione saltata.");
            return;
        }

        System.out.println("Inizio importazione Characters.csv...");
        String csvFilePath = "datasets/Characters.csv";

        try (Reader in = new FileReader(csvFilePath)) {
            Iterable<CSVRecord> records = CSVFormat.DEFAULT.builder()
                    .setHeader()
                    .setSkipHeaderRecord(true)
                    .build()
                    .parse(in);

            List<Character> batch = new ArrayList<>();
            int batchSize = 1000;

            for (CSVRecord record : records) {
                Long id = parseLongSafe(record.get("character_mal_id"));
                
                // Previene il crash saltando le righe difettose del dataset
                if (id == null) {
                    continue;
                }

                Character character = new Character();
                character.setCharacterMalId(id);
                character.setUrl(record.get("url"));
                character.setName(record.get("name"));
                character.setNameKanji(record.get("name_kanji"));
                character.setImage(record.get("image"));
                character.setFavorites(parseIntegerSafe(record.get("favorites")));
                character.setAbout(record.get("about"));

                batch.add(character);

                if (batch.size() >= batchSize) {
                    characterRepository.saveAll(batch);
                    batch.clear();
                    System.out.println("Salvati " + batchSize + " personaggi...");
                }
            }

            if (!batch.isEmpty()) {
                characterRepository.saveAll(batch);
            }

            System.out.println("Importazione Characters completata con successo!");
        } catch (Exception e) {
            System.err.println("Errore durante l'importazione del CSV: " + e.getMessage());
        }
    }

    private Long parseLongSafe(String value) {
        if (value == null || value.trim().isEmpty()) return null;
        try { return Long.parseLong(value.trim()); } catch (NumberFormatException e) { return null; }
    }

    private Integer parseIntegerSafe(String value) {
        if (value == null || value.trim().isEmpty()) return null;
        try { return Integer.parseInt(value.trim()); } catch (NumberFormatException e) { return null; }
    }
}