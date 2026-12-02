package com.example.authservice.config;

import com.example.authservice.dto.RegisterRequest;
import com.example.authservice.model.User;
import com.example.authservice.model.UserRole;
import com.example.authservice.repository.AuthUserRepository;
import com.example.authservice.service.AuthUserService;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class DefaultUsersInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DefaultUsersInitializer.class);

    private record RealmCourier(String keycloakId, String name, String surname, String email) {
    }

    private static final List<RealmCourier> REALM_COURIERS = List.of(
            new RealmCourier("c0a1e001-5b2f-4c8e-9a10-000000000001", "Adam", "Kowalski", "c1@wp.pl"),
            new RealmCourier("c0a1e002-5b2f-4c8e-9a10-000000000002", "Bartosz", "Nowak", "c2@wp.pl"),
            new RealmCourier("c0a1e003-5b2f-4c8e-9a10-000000000003", "Celina", "Wiśniewska", "c3@wp.pl"),
            new RealmCourier("c0a1e004-5b2f-4c8e-9a10-000000000004", "Dawid", "Wójcik", "c4@wp.pl"),
            new RealmCourier("c0a1e005-5b2f-4c8e-9a10-000000000005", "Ewa", "Kamińska", "c5@wp.pl"),
            new RealmCourier("c0a1e006-5b2f-4c8e-9a10-000000000006", "Filip", "Lewandowski", "c6@wp.pl"),
            new RealmCourier("c0a1e007-5b2f-4c8e-9a10-000000000007", "Grzegorz", "Zieliński", "c7@wp.pl"),
            new RealmCourier("c0a1e008-5b2f-4c8e-9a10-000000000008", "Hanna", "Szymańska", "c8@wp.pl"),
            new RealmCourier("c0a1e009-5b2f-4c8e-9a10-000000000009", "Igor", "Woźniak", "c9@wp.pl"),
            new RealmCourier("c0a1e010-5b2f-4c8e-9a10-000000000010", "Julia", "Dąbrowska", "c10@wp.pl")
    );

    private final AuthUserService authUserService;
    private final AuthUserRepository userRepository;

    public DefaultUsersInitializer(AuthUserService authUserService, AuthUserRepository userRepository) {
        this.authUserService = authUserService;
        this.userRepository = userRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        createDefaultUser(
                "Daniel",
                "Kordynatoro",
                "duser@wp.pl",
                "User123!",
                UserRole.DISPATCHER
        );

        createDefaultUser(
                "Cam",
                "Kuriero",
                "cuser@wp.pl",
                "User123!",
                UserRole.COURIER
        );

        REALM_COURIERS.forEach(this::createRealmCourierProfile);
    }

    private void createRealmCourierProfile(RealmCourier courier) {
        if (userRepository.existsByEmail(courier.email())) {
            return;
        }
        userRepository.save(new User(
                courier.keycloakId(),
                courier.name(),
                courier.surname(),
                courier.email(),
                UserRole.COURIER
        ));
        log.info("Created profile for realm courier: {}", courier.email());
    }

    private void createDefaultUser(String name, String surname, String email, String password, UserRole role) {
        if (userRepository.existsByEmail(email)) {
            log.info("Default user already exists: {}", email);
            return;
        }

        RegisterRequest request = new RegisterRequest(name, surname, email, password);

        try {
            if (role == UserRole.DISPATCHER) {
                authUserService.registerDispatcher(request);
            } else if (role == UserRole.COURIER) {
                authUserService.registerCourier(request);
            }
            log.info("Created default user: {} ({})", email, role);
        } catch (Exception e) {
            log.warn("Could not create default user {}: {}", email, e.getMessage());
        }
    }
}