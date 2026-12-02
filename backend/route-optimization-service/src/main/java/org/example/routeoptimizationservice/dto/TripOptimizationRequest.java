package org.example.routeoptimizationservice.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record TripOptimizationRequest(
        @NotNull(message = "Algorithm is required")
        OptimizationAlgorithm algorithm,

        @NotNull(message = "Optimization criterion is required")
        OptimizationCriterion criterion,

        @Positive(message = "Fuel consumption must be greater than 0")
        Double fuelConsumptionLitersPer100km
) {
}
