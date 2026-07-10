package com.progetto.tweb.anime;

import jakarta.persistence.*;

@Entity
@Table(name = "anime_details")
public class AnimeDetails {

    @Id
    @Column(name = "mal_id")
    private Long malId; // L'ID di MyAnimeList

    @Column(nullable = false, columnDefinition = "TEXT")
    private String title;

    @Column(name = "title_japanese", columnDefinition = "TEXT")
    private String titleJapanese;

    private String type;
    private String status;
    private String year;
    private String episodes;

    @Column(columnDefinition = "TEXT")
    private String synopsis;

    @Column(columnDefinition = "TEXT")
    private String image_url;

    // Costruttore vuoto obbligatorio
    public AnimeDetails() {}

    // DA FARE: Genera i Getter e Setter con IntelliJ per tutti questi campi!
}