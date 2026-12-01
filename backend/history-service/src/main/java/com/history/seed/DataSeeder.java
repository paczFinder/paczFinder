package com.history.seed;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.history.entity.RouteHistory;
import com.history.entity.RouteHistoryStop;
import com.history.repository.RouteHistoryRepository;
import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.transaction.Transactional;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;

/**
 * Wypełnia pustą tabelę historii tras danymi z seed/route-history.json.
 * tripId / deliveryId odpowiadają danym z seedów delivery-service (pusta baza, ID od 1).
 */
@ApplicationScoped
public class DataSeeder {

    private static final Logger LOG = Logger.getLogger(DataSeeder.class);
    private static final String SEED_FILE = "seed/route-history.json";

    private final RouteHistoryRepository routeHistoryRepository;
    private final ObjectMapper objectMapper;
    private final boolean enabled;

    public DataSeeder(
            RouteHistoryRepository routeHistoryRepository,
            ObjectMapper objectMapper,
            @ConfigProperty(name = "app.seed.routes.enabled", defaultValue = "true") boolean enabled
    ) {
        this.routeHistoryRepository = routeHistoryRepository;
        this.objectMapper = objectMapper;
        this.enabled = enabled;
    }

    record StopSeed(
            Long deliveryId,
            Integer stopOrder,
            String address,
            Double latitude,
            Double longitude
    ) {
    }

    record RouteHistorySeed(
            Long sourceRoutePlanId,
            Long tripId,
            Long totalDistanceM,
            Long drivingTimeS,
            Long serviceTimeS,
            Long totalTimeS,
            Instant calculatedAt,
            String courierKeycloakId,
            List<StopSeed> stops
    ) {
    }

    @Transactional
    void onStart(@Observes StartupEvent event) {
        if (!enabled) {
            return;
        }
        if (routeHistoryRepository.count() > 0) {
            LOG.debug("Route history table is not empty – skipping route history seed");
            return;
        }

        List<RouteHistorySeed> seeds = read();
        for (RouteHistorySeed seed : seeds) {
            RouteHistory history = new RouteHistory();
            history.sourceRoutePlanId = seed.sourceRoutePlanId();
            history.tripId = seed.tripId();
            history.totalDistanceM = seed.totalDistanceM();
            history.drivingTimeS = seed.drivingTimeS();
            history.serviceTimeS = seed.serviceTimeS();
            history.totalTimeS = seed.totalTimeS();
            history.calculatedAt = seed.calculatedAt() != null ? seed.calculatedAt() : Instant.now();
            history.courierKeycloakId = seed.courierKeycloakId();

            seed.stops().stream()
                    .sorted(Comparator.comparingInt(StopSeed::stopOrder))
                    .forEach(stopSeed -> {
                        RouteHistoryStop stop = new RouteHistoryStop();
                        stop.routeHistory = history;
                        stop.deliveryId = stopSeed.deliveryId();
                        stop.stopOrder = stopSeed.stopOrder();
                        stop.address = stopSeed.address();
                        stop.latitude = stopSeed.latitude();
                        stop.longitude = stopSeed.longitude();
                        history.stops.add(stop);
                    });

            routeHistoryRepository.persist(history);
        }
        LOG.infof("Seeded %d route history entries", seeds.size());
    }

    private List<RouteHistorySeed> read() {
        try (InputStream input = Thread.currentThread().getContextClassLoader().getResourceAsStream(SEED_FILE)) {
            if (input == null) {
                throw new IllegalStateException("Seed file not found on classpath: " + SEED_FILE);
            }
            return objectMapper.readValue(input, new TypeReference<>() {
            });
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot read seed file " + SEED_FILE, e);
        }
    }
}
