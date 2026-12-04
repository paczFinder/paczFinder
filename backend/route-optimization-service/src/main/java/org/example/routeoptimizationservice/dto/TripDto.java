package org.example.routeoptimizationservice.dto;

public record TripDto(
        Long id,
        Long vehicleId,
        String registrationNumber,
        Integer vehicleCapacity,
        String courierKeycloakId,
        String status
) {
}
