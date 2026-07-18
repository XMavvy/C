package com.example.demo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AnimeDetailsRepository extends JpaRepository<AnimeDetails, Long> {
    // Eredita automaticamente metodi come save(), findAll(), findById()
}