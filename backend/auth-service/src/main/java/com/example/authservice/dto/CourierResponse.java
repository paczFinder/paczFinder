package com.example.authservice.dto;

import com.example.authservice.model.User;

/** Kurier do wyświetlenia na froncie: keycloakId odpowiada courierKeycloakId w pojazdach i kursach. */
public record CourierResponse(
        String keycloakId,
        String name,
        String surname,
        String email
) {
    public static CourierResponse from(User user) {
        return new CourierResponse(user.getKeycloakId(), user.getName(), user.getSurname(), user.getEmail());
    }
}
