package com.example.resourceservice.controller;

import com.example.resourceservice.model.Resource;
import com.example.resourceservice.service.ResourceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    @Autowired
    private ResourceService resourceService;

    @PostMapping
    public ResponseEntity<Resource> addResource(@RequestBody Resource resource) {
        return ResponseEntity.ok(resourceService.addResource(resource));
    }

    @GetMapping
    public ResponseEntity<List<Resource>> getAllResources() {
        return ResponseEntity.ok(resourceService.getAllResources());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Resource> getResource(@PathVariable Long id) {
        return ResponseEntity.ok(resourceService.getResourceById(id));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Resource> updateStatus(@PathVariable Long id, @RequestParam Boolean isActive) {
        return ResponseEntity.ok(resourceService.updateStatus(id, isActive));
    }

    @PutMapping("/{id}/decrease")
    public ResponseEntity<Resource> decreaseQuantity(@PathVariable Long id) {
        return ResponseEntity.ok(resourceService.decreaseQuantity(id));
    }

    @PutMapping("/{id}/quantity")
    public ResponseEntity<Resource> modifyQuantity(@PathVariable Long id, @RequestParam int delta) {
        return ResponseEntity.ok(resourceService.modifyQuantity(id, delta));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteResource(@PathVariable Long id) {
        System.out.println("Received delete request for resource ID: " + id);
        resourceService.deleteResource(id);
        return ResponseEntity.noContent().build();
    }
}
