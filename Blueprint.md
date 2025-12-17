# **Resource Management System \- Technical Blueprint**

Version: 1.0.0  
Architecture Style: Microservices (Spring Cloud)

## **1\. Global Technology Stack & Standards**

All microservices will adhere to the following technical standards to ensure consistency and compatibility.

| Component | Specification |
| :---- | :---- |
| **Language** | Java 21 (LTS) |
| **Framework** | Spring Boot 3.2.x |
| **Cloud Framework** | Spring Cloud 2023.0.x (Finchley/Greenwich successor equivalent) |
| **Build Tool** | Maven 3.8.7|
| **Database** | PostgreSQL 16 (Separate instance/schema per service) |
| **Service Registry** | Netflix Eureka |
| **Gateway** | Spring Cloud Gateway |
| **Communication** | OpenFeign (Sync), REST |
| **Containerization** | Docker, Docker Compose |
| **Frontend** | React 18, TypeScript, TailwindCSS |

## **2\. Infrastructure Services**

### **2.1. Discovery Service (Eureka Server)**

* **Artifact ID:** discovery-service  
* **Port:** 8761  
* **Functionality:** Acts as the phonebook for microservices. Services register here, and the Gateway queries it to route traffic.  
* **Dependencies:** spring-cloud-starter-netflix-eureka-server  
* **Key Configuration (application.yml):**  
  server.port: 8761  
  eureka:  
    client:  
      register-with-eureka: false  
      fetch-registry: false

* **Main Class Annotation:** @EnableEurekaServer

### **2.2. API Gateway Service**

* **Artifact ID:** api-gateway  
* **Port:** 8080 (Entry Point)  
* **Functionality:** Single entry point for the React frontend. Handles routing, load balancing, and cross-cutting concerns (CORS).  
* **Dependencies:** spring-cloud-starter-gateway, spring-cloud-starter-netflix-eureka-client  
* **Routing Config (application.yml):**  
  spring:  
    cloud:  
      gateway:  
        discovery:  
          locator:  
            enabled: true  
            lower-case-service-id: true  
        routes:  
          \- id: user-service  
            uri: lb://user-service  
            predicates:  
              \- Path=/api/users/\*\*  
          \- id: resource-service  
            uri: lb://resource-service  
            predicates:  
              \- Path=/api/resources/\*\*  
          \- id: booking-service  
            uri: lb://booking-service  
            predicates:  
              \- Path=/api/bookings/\*\*

## **3\. Domain Microservices**

### **3.1. User Service**

**Role:** Manages user identities, profiles, and roles.

* **Artifact ID:** user-service  
* **Port:** 8081 (random in prod, registered to Eureka)  
* **Database:** resource\_mgmt\_user\_db

#### **Data Layer**

**Schema (PostgreSQL):**  
CREATE TABLE users (  
    id BIGSERIAL PRIMARY KEY,  
    username VARCHAR(50) UNIQUE NOT NULL,  
    email VARCHAR(100) UNIQUE NOT NULL,  
    password\_hash VARCHAR(255) NOT NULL,  
    role VARCHAR(20) DEFAULT 'USER',  
    created\_at TIMESTAMP DEFAULT CURRENT\_TIMESTAMP  
);

**Entity (User.java):**

* Fields: Long id, String username, String email, String password, Role role.  
* Annotations: @Entity, @Table(name="users").

**Repository (UserRepository.java):**

* Extends: JpaRepository\<User, Long\>  
* Methods: Optional\<User\> findByEmail(String email);

#### **Service Layer (UserService.java)**

* **Functionality:** Registration logic, User validation, DTO conversion.  
* **Key Logic:**  
  * registerUser(UserDto): Checks if email exists \-\> Encrypts password \-\> Saves.  
  * getUserById(Long id): Returns user details or throws UserNotFoundException.

#### **Controller Layer (UserController.java)**

* POST /api/users/register: Create new user.  
* GET /api/users/{id}: Get public user info.  
* GET /api/users/validate/{id}: (Internal) Used by other services to check if user exists.

### **3.2. Resource Service**

**Role:** Manages the inventory of resources (e.g., Rooms, Equipment, Cars).

* **Artifact ID:** resource-service  
* **Port:** 8082  
* **Database:** resource\_mgmt\_resource\_db

#### **Data Layer**

**Schema (PostgreSQL):**  
CREATE TABLE resources (  
    id BIGSERIAL PRIMARY KEY,  
    name VARCHAR(100) NOT NULL,  
    type VARCHAR(50) NOT NULL, \-- e.g., 'CONFERENCE\_ROOM', 'PROJECTOR'  
    capacity INT,  
    is\_active BOOLEAN DEFAULT TRUE,  
    description TEXT  
);

**Entity (Resource.java):**

* Fields: Long id, String name, ResourceType type, Integer capacity, Boolean isActive.  
* Annotations: @Entity.

**Repository (ResourceRepository.java):**

* Extends: JpaRepository\<Resource, Long\>  
* Methods: List\<Resource\> findByType(String type);

#### **Service Layer (ResourceService.java)**

* **Functionality:** CRUD operations for resources.  
* **Key Logic:**  
  * checkAvailability(Long id): Checks isActive flag (Does NOT check bookings; that's Booking Service's job).

#### **Controller Layer (ResourceController.java)**

* POST /api/resources: Admin adds a resource.  
* GET /api/resources: List all resources.  
* GET /api/resources/{id}: Detail view.  
* PUT /api/resources/{id}/status: Toggle active/inactive.

### **3.3. Booking Service (The Orchestrator)**

**Role:** Handles business logic for reserving resources. Connects Users to Resources.

* **Artifact ID:** booking-service  
* **Port:** 8083  
* **Database:** resource\_mgmt\_booking\_db  
* **Communication:** Uses **Feign Clients** to talk to User and Resource services.

#### **Data Layer**

**Schema (PostgreSQL):**  
CREATE TABLE bookings (  
    id BIGSERIAL PRIMARY KEY,  
    user\_id BIGINT NOT NULL,  
    resource\_id BIGINT NOT NULL,  
    start\_time TIMESTAMP NOT NULL,  
    end\_time TIMESTAMP NOT NULL,  
    status VARCHAR(20) \-- 'CONFIRMED', 'CANCELLED', 'COMPLETED'  
);

**Entity (Booking.java):**

* Fields: Long id, Long userId, Long resourceId, LocalDateTime startTime, LocalDateTime endTime, BookingStatus status.

**Repository (BookingRepository.java):**

* Extends: JpaRepository\<Booking, Long\>  
* Methods:  
  * List\<Booking\> findByUserId(Long userId);  
  * @Query to find overlapping bookings for a specific resource.

#### **Inter-Service Communication (Feign Clients)**

1. **UserClient.java**  
   @FeignClient(name \= "user-service")  
   public interface UserClient {  
       @GetMapping("/api/users/validate/{id}")  
       Boolean validateUser(@PathVariable("id") Long id);  
   }

2. **ResourceClient.java**  
   @FeignClient(name \= "resource-service")  
   public interface ResourceClient {  
       @GetMapping("/api/resources/{id}")  
       ResourceDto getResource(@PathVariable("id") Long id);  
   }

#### **Service Layer (BookingService.java)**

* **Functionality:**  
  1. **Create Booking:**  
     * Call UserClient to verify user exists.  
     * Call ResourceClient to verify resource exists and is active.  
     * Query local DB to ensure no time overlap for that resource.  
     * Save Booking.  
* **Key Logic:** synchronized or optimistic locking to prevent double booking.

#### **Controller Layer (BookingController.java)**

* POST /api/bookings: Create a reservation.  
* GET /api/bookings/user/{userId}: Get history for a user.

## **4\. Frontend Application (React)**

* **Technology:** React (Vite), Redux Toolkit (State), React Router.  
* **Structure:**  
  src/  
  ├── api/           \# Axios instances configured for Gateway URL (localhost:8080)  
  ├── components/    \# Reusable UI (Cards, Tables, Modals)  
  ├── features/      \# Slices (authSlice, resourceSlice, bookingSlice)  
  ├── pages/  
  │   ├── Login.jsx  
  │   ├── Dashboard.jsx  
  │   ├── ResourceList.jsx  
  │   └── MyBookings.jsx  
  └── App.jsx        \# Routing definitions

* **Integration:**  
  * Frontend makes **all** requests to http://localhost:8080 (API Gateway).  
  * Gateway routes /api/users \-\> User Service, etc.

## **5\. Deployment & Dockerization**

### **5.1. Dockerfile Template (Java Services)**

Each Java service will use this standard multi-stage build pattern:  
\# Build Stage  
FROM maven:3.9.6-eclipse-temurin-17 AS build  
WORKDIR /app  
COPY pom.xml .  
COPY src ./src  
RUN mvn clean package \-DskipTests

\# Run Stage  
FROM eclipse-temurin:17-jre-alpine  
WORKDIR /app  
COPY \--from=build /app/target/\*.jar app.jar  
ENTRYPOINT \["java", "-jar", "app.jar"\]

### **5.2. Docker Compose (docker-compose.yml)**

Orchestrates the entire system.  
version: '3.8'  
services:  
  \# \--- Databases \---  
  user-db:  
    image: postgres:16-alpine  
    environment:  
      POSTGRES\_DB: resource\_mgmt\_user\_db  
      POSTGRES\_USER: postgres  
      POSTGRES\_PASSWORD: password  
    ports: \["5432:5432"\] \# Mapped for local debugging

  resource-db:  
    image: postgres:16-alpine  
    environment:  
      POSTGRES\_DB: resource\_mgmt\_resource\_db  
      POSTGRES\_USER: postgres  
      POSTGRES\_PASSWORD: password  
    ports: \["5433:5432"\]

  booking-db:  
    image: postgres:16-alpine  
    environment:  
      POSTGRES\_DB: resource\_mgmt\_booking\_db  
      POSTGRES\_USER: postgres  
      POSTGRES\_PASSWORD: password  
    ports: \["5434:5432"\]

  \# \--- Infrastructure \---  
  discovery-service:  
    build: ./discovery-service  
    ports: \["8761:8761"\]  
    environment:  
      \- EUREKA\_CLIENT\_REGISTER\_WITH\_EUREKA=false  
      \- EUREKA\_CLIENT\_FETCH\_REGISTRY=false

  api-gateway:  
    build: ./api-gateway  
    ports: \["8080:8080"\]  
    depends\_on:  
      \- discovery-service  
    environment:  
      \- EUREKA\_CLIENT\_SERVICEURL\_DEFAULTZONE=http://discovery-service:8761/eureka/

  \# \--- Microservices \---  
  user-service:  
    build: ./user-service  
    depends\_on:  
      \- discovery-service  
      \- user-db  
    environment:  
      \- SPRING\_DATASOURCE\_URL=jdbc:postgresql://user-db:5432/resource\_mgmt\_user\_db  
      \- EUREKA\_CLIENT\_SERVICEURL\_DEFAULTZONE=http://discovery-service:8761/eureka/

  resource-service:  
    build: ./resource-service  
    depends\_on:  
      \- discovery-service  
      \- resource-db  
    environment:  
      \- SPRING\_DATASOURCE\_URL=jdbc:postgresql://resource-db:5432/resource\_mgmt\_resource\_db  
      \- EUREKA\_CLIENT\_SERVICEURL\_DEFAULTZONE=http://discovery-service:8761/eureka/

  booking-service:  
    build: ./booking-service  
    depends\_on:  
      \- discovery-service  
      \- booking-db  
    environment:  
      \- SPRING\_DATASOURCE\_URL=jdbc:postgresql://booking-db:5432/resource\_mgmt\_booking\_db  
      \- EUREKA\_CLIENT\_SERVICEURL\_DEFAULTZONE=http://discovery-service:8761/eureka/

  \# \--- Frontend \---  
  frontend:  
    build: ./frontend  
    ports: \["3000:3000"\]  
    environment:  
      \- REACT\_APP\_API\_URL=http://localhost:8080  