package com.example.resourceservice.service;

import com.example.resourceservice.model.Resource;
import com.example.resourceservice.repository.ResourceRepository;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

class ResourceServiceTest {

    @Mock
    private ResourceRepository resourceRepository;

    @InjectMocks
    private ResourceService resourceService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void addResource_Success() {
        Resource res = new Resource();
        res.setName("Room A");
        
        when(resourceRepository.save(any(Resource.class))).thenAnswer(i -> {
            Resource r = i.getArgument(0);
            r.setId(1L);
            return r;
        });

        Resource created = resourceService.addResource(res);
        Assertions.assertEquals(1L, created.getId());
        Assertions.assertEquals("Room A", created.getName());
    }

    @Test
    void updateStatus_Success() {
        Resource res = new Resource();
        res.setId(1L);
        res.setIsActive(true);

        when(resourceRepository.findById(1L)).thenReturn(Optional.of(res));
        when(resourceRepository.save(any(Resource.class))).thenReturn(res);

        Resource updated = resourceService.updateStatus(1L, false);
        Assertions.assertFalse(updated.getIsActive());
    }

    @Test
    void getResourceById_NotFound() {
        when(resourceRepository.findById(99L)).thenReturn(Optional.empty());
        Assertions.assertThrows(RuntimeException.class, () -> resourceService.getResourceById(99L));
    }
}
