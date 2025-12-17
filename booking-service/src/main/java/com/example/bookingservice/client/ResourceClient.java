package com.example.bookingservice.client;

import com.example.bookingservice.dto.ResourceDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "resource-service")
public interface ResourceClient {
    @GetMapping("/api/resources/{id}")
    ResourceDto getResource(@PathVariable("id") Long id);

    @org.springframework.web.bind.annotation.PutMapping("/api/resources/{id}/decrease")
    ResourceDto decreaseQuantity(@PathVariable("id") Long id);
}
