package org.example.routeoptimizationservice.dto;

import java.util.List;

public record TripOptimizationResult(
        Long tripId,
        OptimizationAlgorithm algorithm,
        OptimizationCriterion criterion,
        List<Long> deliveryIdsInOrder,
        double totalDistanceMeters,
        double totalDurationSeconds,
        double fuelLiters,
        Long historyId
) {
}
