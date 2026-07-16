package com.example.demo;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVRecord;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.io.FileReader;
import java.io.Reader;

@Component
public class AnimeDataImporter implements CommandLineRunner {

    @Autowired
    private AnimeDetailsRepository repository;

    @Override
    public void run(String... args) throws Exception {
        // Controlla se il database è vuoto prima di importare
        if (repository.count() == 0) {
            System.out.println("Database vuoto. Inizio importazione di Details.csv...");
            
            try {
                Reader in = new FileReader("../../datasets/Details.csv");
                Iterable<CSVRecord> records = CSVFormat.DEFAULT
                        .builder()
                        .setHeader()
                        .setSkipHeaderRecord(true)
                        .build()
                        .parse(in);

                for (CSVRecord record : records) {
                    AnimeDetails anime = new AnimeDetails();
    
                    // Usa i nomi corretti creati nel file AnimeDetails
                    anime.setMalId(Long.parseLong(record.get("mal_id"))); 
                    anime.setTitle(record.get("title"));

                    repository.save(anime);
                }
                
                System.out.println("Importazione completata con successo!");
            } catch (Exception e) {
                System.out.println("Errore durante l'importazione: " + e.getMessage());
            }

        } else {
            System.out.println("Dati già presenti nel database. Importazione saltata.");
        }
    }
}