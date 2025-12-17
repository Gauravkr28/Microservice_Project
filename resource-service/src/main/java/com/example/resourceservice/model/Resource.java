package com.example.resourceservice.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "resources")
@Data
public class Resource {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String type; // e.g., 'CONFERENCE_ROOM', 'PROJECTOR'

    private Integer capacity;
    
    @Column(columnDefinition = "integer default 1")
    private Integer quantity = 1;

    private Boolean isActive = true;

    private String description;
}
