package com.example.resourceservice.repository;

import java.util.List;
import com.example.resourceservice.model.Resource;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ResourceRepository extends JpaRepository<Resource, Long> {
    List<Resource> findByType(String type);
    Optional<Resource> findByNameAndType(String name, String type);
}
