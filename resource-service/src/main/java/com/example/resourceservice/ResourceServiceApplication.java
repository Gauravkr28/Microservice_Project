package com.example.resourceservice;

import com.example.resourceservice.model.Resource;
import com.example.resourceservice.repository.ResourceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class ResourceServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(ResourceServiceApplication.class, args);
	}

	@Bean
	CommandLineRunner runner(ResourceRepository repository) {
		return args -> {
			if (repository.count() == 0) {
				Resource r1 = new Resource();
				r1.setName("Conference Room A");
				r1.setType("Room");
				r1.setCapacity(10);
				r1.setDescription("Main conference room with projector");
				repository.save(r1);

				Resource r2 = new Resource();
				r2.setName("Projector P1");
				r2.setType("Equipment");
				r2.setCapacity(1);
				r2.setDescription("Portable HD Projector");
				repository.save(r2);

				Resource r3 = new Resource();
				r3.setName("Lab 3");
				r3.setType("Lab");
				r3.setCapacity(30);
				r3.setDescription("Computer Lab with 30 workstations");
				repository.save(r3);
			}
		};
	}

}
