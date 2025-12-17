# Smart Campus Resource Management System - Viva Questions & Answers

## 1. Explain how microservices help the project?
**Answer:**
Microservices Architecture breaks a large application into smaller, independent services that run in their own processes. In our **Smart Campus Resource Management System**, this helps in several ways:

1.  **Scalability**: If the "Booking" feature encounters heavy traffic (e.g., during exam season), we can scale up *just* the `booking-service` without needing to add resources to the `user-service`.
2.  **Fault Isolation**: If the `resource-service` goes down (e.g., a bug or crash), the `user-service` and `booking-service` can likely still operate (e.g., users can login and view past bookings), preventing a total system failure.
3.  **Technology Independence**: Each service has its own database (`user_db`, `resource_db`, `booking_db`). We could theoretically write the User Service in Python and the Booking Service in Java, and they would still work together.
4.  **Independent Deployment**: We can update the `frontend` or `api-gateway` without restarting the entire backend system.

**Diagram: Microservices Structure**
```mermaid
graph TD
    Client[Frontend / User] --> Gateway[API Gateway :8080]
    Gateway --> Service1[User Service :8081]
    Gateway --> Service2[Resource Service :8082]
    Gateway --> Service3[Booking Service :8083]
    Service1 --> DB1[(User DB)]
    Service2 --> DB2[(Resource DB)]
    Service3 --> DB3[(Booking DB)]
```

---

## 2. What is JPA and JPA Repository?
**Answer:**
*   **JPA (Java Persistence API)** is a *specification* (a set of rules) in Java for mapping Java objects to relational database tables. It allows us to treat database rows as Java classes (`Entities`).
*   **JPA Repository** is a Spring Data interface that implements JPA. It provides standard methods to interact with the database so we don't have to write raw SQL queries manually.

In our project, `ResourceRepository` extends `JpaRepository`, which gives us powerful database methods out of the box.

---

## 3. What is CrudRepository?
**Answer:**
`CrudRepository` is a core interface in Spring Data. "CRUD" stands for **Create, Read, Update, Delete**.
It provides generic methods for these four basic operations, such as:
*   `save(entity)` (Create/Update)
*   `findById(id)` (Read)
*   `findAll()` (Read)
*   `deleteById(id)` (Delete)

---

## 4. Difference between CPA Repository and CrudRepository?
**Answer:**
*(Assuming you meant **JPA Repository** vs CrudRepository)*

1.  **Hierarchy**: `JpaRepository` extends `PagingAndSortingRepository`, which extends `CrudRepository`. It is the most powerful interface.
2.  **Functionality**:
    *   **CrudRepository**: Provides only basic CRUD functions.
    *   **PagingAndSortingRepository**: Adds methods to retrieve data in pages (pagination) and sorted order.
    *   **JpaRepository**: Adds JPA-specific methods like `flush()` (forcing data to save immediately) and `deleteInBatch()` (deleting multiple rows in one query), which are very useful for performance optimization.

In our project, we use `JpaRepository` because it includes everything from the others plus the advanced JPA features.

---

## 5. What is CRUD operation in this project?
**Answer:**
In our **Resource Service**, the CRUD operations are:

1.  **Create (C)**:
    *   **Action**: Admin adds a new resource (e.g., "Lab 3").
    *   **Code**: `resourceRepository.save(newResource)` inside `addResource()`.
2.  **Read (R)**:
    *   **Action**: User views the list of available Resources.
    *   **Code**: `resourceRepository.findAll()`.
3.  **Update (U)**:
    *   **Action**: Admin increases the quantity of a projector or approves a booking.
    *   **Code**: `resourceRepository.save(existingResource)` after modifying the quantity field.
4.  **Delete (D)**:
    *   **Action**: Admin removes a broken resource from the system.
    *   **Code**: `resourceRepository.deleteById(id)`.

---

## 6. How can you communicate between database of 2 services?
**Answer:**
**You DO NOT communicate between databases directly.** Ideally, Service A's database is private to Service A.
To communicate, **Service A calls Service B's API**, and then Service B talks to its own database.

**Example in our Project:**
When a `Booking` is confirmed, the `booking-service` needs to reduce the quantity in the `resource-service`.
1.  `booking-service` **DOES NOT** run a SQL query on `resource_db`.
2.  Instead, `booking-service` uses a **Feign Client** (an HTTP client) to call the `resource-service` API endpoint (`PUT /api/resources/{id}/decrease`).
3.  The `resource-service` receives this request and updates its own database.

---

## 7. What is Spring Boot and how is it helpful?
**Answer:**
Spring Boot is a framework that makes it easy to create stand-alone, production-grade Spring based Applications.
**How it helps:**
1.  **Embedded Server**: It has Tomcat built-in, so we just run the JAR file (`java -jar app.jar`) without installing a separate web server.
2.  **Auto Configuration**: It automatically configures libraries based on what calls are on the classpath (e.g., if it sees `spring-boot-starter-web`, it sets up a web server).
3.  **Starters**: It provides "starter" dependency packs (e.g., `spring-boot-starter-data-jpa`) that bring in all necessary JARs at once, simplifying the `pom.xml`.

---

## 8. What is Dependency Injection and show in the project?
**Answer:**
**Dependency Injection (DI)** is a design pattern where the framework (Spring) creates objects ("Beans") and injects them where needed, rather than the programmer creating them with `new ClassName()`. This is also called **Inversion of Control (IoC)**.

**In the Project:**
Look at `ResourceController.java`:
```java
@RestController
public class ResourceController {

    @Autowired // <--- DEPENDENCY INJECTION
    private ResourceService resourceService;

    // ...
}
```
Here, we do **not** write `resourceService = new ResourceService()`. Spring creates the Service and "injects" it into the Controller automatically. This makes testing easier because we can inject a "Mock" service during tests.

---

## 9. How testing framework helps and show in the project?
**Answer:**
We use **JUnit** and **Mockito**.
1.  **JUnit**: Runs the tests and asserts (checks) if the result is what we expect.
2.  **Mockito**: Creates "fake" versions of dependencies.

**Example:**
In a test for `BookingService`, we don't want to actually send an email or charge a credit card. We "mock" those components.
This ensures our logic works (e.g., "status changes to CONFIRMED") without relying on external system states. It automates quality assurance so we catch bugs before deploying.

---

## 10. What is Eureka Server and how is it helpful?
**Answer:**
**Eureka** is a Service Discovery Server (the "Phonebook" of microservices).
**How it works:**
1.  When `booking-service` starts, it tells Eureka: "I am BOOKING-SERVICE and I am at IP 192.168.1.5, Port 8083."
2.  When `api-gateway` receives a request for `/booking`, it asks Eureka: "Where is BOOKING-SERVICE?"
3.  Eureka replies with the IP and Port.
**Helpful:**
This means we **never hardcode IP addresses**. We can spin up 10 instances of `booking-service` on different ports, and Eureka will find them all for Load Balancing.

**Diagram: Service Discovery**
```mermaid
sequenceDiagram
    participant User Service
    participant Eureka Server
    participant API Gateway
    
    User Service->>Eureka Server: "I'm alive at Port 8081!"
    API Gateway->>Eureka Server: "Where is User Service?"
    Eureka Server->>API Gateway: "It is at localhost:8081"
    API Gateway->>User Service: Forwards Request
```

---

## 11. How API Gateway is working and how is it helpful?
**Answer:**
The **API Gateway** (Spring Cloud Gateway) sits between the Frontend and the Microservices.
**How it works:**
*   It listens on Port `8080`.
*   It uses **Routes** defined in `application.yml` (e.g., path `/api/booking/**` -> `lb://BOOKING-SERVICE`).
*   It forwards the request to the correct microservice.

**Helpful:**
1.  **Single Entry Point**: The Frontend only needs to know one URL (`localhost:8080`), not 4 different ports.
2.  **Security**: We can handle Authentication (checking tokens) and CORS (Cross-Origin Resource Sharing) in one place (the Gateway) rather than in every service.
3.  **Routing**: It handles the logic of finding services via Eureka.

---

## 12. How database is handled through frontend in project?
**Answer:**
**CRITICAL:** The Frontend **NEVER** accesses the Database directly. This would be a massive security risk.

**The Flow:**
1.  **Frontend (React)**: User clicks "Book Now". Browser sends HTTP POST request to Gateway (`localhost:8080`).
2.  **Gateway**: Forwards request to `Booking Service` (`localhost:8083`).
3.  **Controller**: `BookingController` receives request.
4.  **Service**: `BookingService` executes business logic (e.g., checking dates).
5.  **Repository**: `BookingRepository` executes SQL (`INSERT INTO bookings...`).
6.  **Database**: Postgres stores the data.

**Diagram: Frontend to Database Flow**
```mermaid
graph LR
    Browser[React Frontend] -- HTTP Request --> Gateway[API Gateway]
    Gateway -- HTTP Request --> Controller[Spring Controller]
    Controller -- Java Method --> Service[Service Layer]
    Service -- Java Method --> Repo[JPA Repository]
    Repo -- SQL Query --> DB[(PostgreSQL Database)]
```
