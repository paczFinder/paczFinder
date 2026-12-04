package com.example.authservice.dto;

import com.example.authservice.model.User;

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
