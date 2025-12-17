package com.example.resourceservice.service;

import com.example.resourceservice.model.Resource;
import com.example.resourceservice.repository.ResourceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ResourceService {

    @Autowired
    private ResourceRepository resourceRepository;

    public Resource addResource(Resource resource) {
        // Check if resource with same name and type exists
        return resourceRepository.findByNameAndType(resource.getName(), resource.getType())
                .map(existing -> {
                    // If exists, increase quantity
                    int newQuantity = existing.getQuantity() + (resource.getQuantity() != null ? resource.getQuantity() : 1);
                    existing.setQuantity(newQuantity);
                    // Update capacity if provided and different (optional logic, assuming we keep existing capacity or max)
                    if (resource.getCapacity() != null) {
                        existing.setCapacity(Math.max(existing.getCapacity(), resource.getCapacity()));
                    }
                    return resourceRepository.save(existing);
                })
                .orElseGet(() -> {
                    // If new, save as is
                    if (resource.getQuantity() == null) {
                        resource.setQuantity(1);
                    }
                    return resourceRepository.save(resource);
                });
    }

    public List<Resource> getAllResources() {
        return resourceRepository.findAll();
    }

    public Resource getResourceById(Long id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resource not found"));
    }

    public Resource updateStatus(Long id, Boolean isActive) {
        Resource resource = getResourceById(id);
        resource.setIsActive(isActive);
        return resourceRepository.save(resource);
    }
    
    public Boolean checkAvailability(Long id) {
        Resource resource = getResourceById(id);
        return resource.getIsActive();
    }

    public Resource decreaseQuantity(Long id) {
        Resource resource = getResourceById(id);
        if (resource.getQuantity() != null && resource.getQuantity() > 0) {
            resource.setQuantity(resource.getQuantity() - 1);
            return resourceRepository.save(resource);
        } else {
            throw new RuntimeException("Resource out of stock");
        }
    }

    public Resource modifyQuantity(Long id, int delta) {
        Resource resource = getResourceById(id);
        int current = resource.getQuantity() != null ? resource.getQuantity() : 0;
        int newQuantity = current + delta;
        if (newQuantity < 0) {
            throw new RuntimeException("Cannot reduce quantity below zero");
        }
        resource.setQuantity(newQuantity);
        return resourceRepository.save(resource);
    }

    public void deleteResource(Long id) {
        resourceRepository.deleteById(id);
    }
}
