package org.example.routeoptimizationservice.config;

import feign.RequestInterceptor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * Przekazuje token użytkownika (nagłówek Authorization z bieżącego żądania HTTP) do wywołań Feign,
 * bo delivery-service i history-service wymagają JWT.
 * Działa dla wywołań w wątku żądania (np. POST /optimization/trips/{tripId}); w wątkach w tle
 * kontekstu żądania nie ma, więc nagłówek nie jest dodawany.
 */
@Configuration
public class FeignAuthConfig {

    @Bean
    public RequestInterceptor authorizationForwardingInterceptor() {
        return template -> {
            if (template.headers().containsKey(HttpHeaders.AUTHORIZATION)) {
                return;
            }
            if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes) {
                String authorization = attributes.getRequest().getHeader(HttpHeaders.AUTHORIZATION);
                if (authorization != null) {
                    template.header(HttpHeaders.AUTHORIZATION, authorization);
                }
            }
        };
    }
}
