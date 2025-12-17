package com.example.apigateway.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

@RestController
public class IndexController {

    @GetMapping("/")
    public Mono<String> index() {
        return Mono.just("Resource Management System API Gateway");
    }
    
    @GetMapping("/api/")
    public Mono<Void> apiIndex(org.springframework.web.server.ServerWebExchange exchange) {
        exchange.getResponse().setStatusCode(org.springframework.http.HttpStatus.PERMANENT_REDIRECT);
        exchange.getResponse().getHeaders().setLocation(java.net.URI.create("/webjars/swagger-ui/index.html"));
        return exchange.getResponse().setComplete();
    }
}
