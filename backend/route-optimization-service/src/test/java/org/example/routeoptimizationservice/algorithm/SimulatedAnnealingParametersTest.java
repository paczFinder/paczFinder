package org.example.routeoptimizationservice.algorithm;

import org.example.routeoptimizationservice.algorithm.RouteScenarios.Scenario;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

import static org.example.routeoptimizationservice.algorithm.RouteScenarios.DEPOT;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Dobór parametrów wyżarzania: sprawdza wszystkie kombinacje parametrów dla 50, 100 i 150 paczek
 * i pokazuje, które ustawienia dają najkrótsze trasy.
 */
class SimulatedAnnealingParametersTest {

    // Sprawdzane wartości parametrów: 3 x 3 x 3 x 3 = 81 kombinacji
    private static final double[] INITIAL_TEMPERATURES = {0.01, 0.1, 0.5};   // T0 = x * koszt startowy
    private static final double[] MIN_TEMPERATURES = {1e-3, 1e-4, 1e-5};     // stop, gdy T < T0 * x
    private static final double[] COOLING_RATES = {0.95, 0.99, 0.995};       // T = T * x
    private static final int[] ITERATIONS = {500, 1000, 2000};               // prób na jeden poziom temperatury

    private static final long SEED = 42L;
    private static final int TOP = 5;   // ile najlepszych kombinacji pokazać

    private static final List<Scenario> SCENARIOS = List.of(
            new Scenario("50 paczek", 50, 3, 45, 104),
            new Scenario("100 paczek", 100, 5, 50, 105),
            new Scenario("150 paczek", 150, 7, 60, 150)
    );

    /** Wynik jednej kombinacji parametrów. */
    private record Result(double initialTemperature, double minTemperature, double coolingRate, int iterations,
                          double km, long millis) {
    }

    @Test
    @DisplayName("Wszystkie kombinacje parametrów wyżarzania – najlepsze dla 50, 100 i 150 paczek")
    void shouldFindBestParameters() {
        for (Scenario scenario : SCENARIOS) {
            List<Location> deliveries = scenario.deliveries();
            double[][] matrix = scenario.costMatrix();

            // Sprawdzamy każdą kombinację parametrów
            List<Result> results = new ArrayList<>();
            for (double initialTemperature : INITIAL_TEMPERATURES) {
                for (double minTemperature : MIN_TEMPERATURES) {
                    for (double coolingRate : COOLING_RATES) {
                        for (int iterations : ITERATIONS) {
                            SimulatedAnnealingOptimizer optimizer = new SimulatedAnnealingOptimizer(
                                    SEED, initialTemperature, minTemperature, coolingRate, iterations);

                            long start = System.nanoTime();
                            Solution solution = optimizer.optimize(DEPOT, deliveries, scenario.capacities(), matrix);
                            long millis = (System.nanoTime() - start) / 1_000_000;

                            assertEquals(scenario.packages(), solution.routes().stream().mapToInt(List::size).sum(),
                                    "Wszystkie paczki powinny zostać dostarczone");
                            results.add(new Result(initialTemperature, minTemperature, coolingRate, iterations,
                                    solution.totalCost() / 1000, millis));
                        }
                    }
                }
            }

            // Sortujemy od najkrótszej trasy (przy remisie szybsza wyżej) i pokazujemy najlepsze
            results.sort(Comparator.comparingDouble(Result::km).thenComparingLong(Result::millis));
            print(scenario, results);
        }
    }

    private static void print(Scenario scenario, List<Result> results) {
        String row = "  %-4s | %-6s | %-8s | %-11s | %-5s | %12s | %9s%n";
        System.out.println();
        System.out.println("  " + scenario.name() + " (" + scenario.vehicles() + " aut x " + scenario.capacity()
                + ") – " + TOP + " najlepszych z " + results.size() + " kombinacji");
        System.out.printf(row, "Nr", "T0", "T min", "Schładzanie", "Próby", "Dystans [km]", "Czas [ms]");
        for (int i = 0; i < TOP; i++) {
            Result r = results.get(i);
            System.out.printf(Locale.ROOT, row, (i + 1) + ".", percent(r.initialTemperature()), r.minTemperature(),
                    r.coolingRate(), r.iterations(), String.format(Locale.ROOT, "%.2f", r.km()), r.millis());
        }
        Result worst = results.getLast();
        System.out.printf(Locale.ROOT, "  Najgorsza: %s, T min %s, schładzanie %s, %d prób – %.2f km%n",
                percent(worst.initialTemperature()), worst.minTemperature(), worst.coolingRate(), worst.iterations(), worst.km());

        Result best = results.getFirst();
        System.out.printf(Locale.ROOT, "  NAJLEPSZE: T0 = %s kosztu, T min = T0 * %s, schładzanie %s, %d prób -> %.2f km%n",
                percent(best.initialTemperature()), best.minTemperature(), best.coolingRate(), best.iterations(), best.km());
    }

    private static String percent(double ratio) {
        return String.format(Locale.ROOT, "%.0f%%", ratio * 100);
    }
}
