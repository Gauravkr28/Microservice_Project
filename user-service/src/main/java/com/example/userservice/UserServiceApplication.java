package com.example.userservice;

import com.example.userservice.model.User;
import com.example.userservice.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class UserServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(UserServiceApplication.class, args);
	}

	@Bean
	CommandLineRunner runner(UserRepository repository) {
		return args -> {
			if (repository.count() == 0) {
				User admin = new User();
				admin.setUsername("admin");
				admin.setEmail("admin@college.edu");
				admin.setPasswordHash("admin123"); // Clear text for demo
				admin.setRole("ADMIN");
				repository.save(admin);

				User faculty = new User();
				faculty.setUsername("faculty1");
				faculty.setEmail("faculty@college.edu");
				faculty.setPasswordHash("faculty123");
				faculty.setRole("FACULTY");
				repository.save(faculty);

				User student = new User();
				student.setUsername("student1");
				student.setEmail("student@college.edu");
				student.setPasswordHash("student123");
				student.setRole("STUDENT");
				repository.save(student);
			}
		};
	}

}
