package com.example.bookingservice.dto;

import lombok.Data;

@Data
public class ResourceDto {
    private Long id;
    private String name;
    private Boolean isActive;
    private Integer quantity;
}
