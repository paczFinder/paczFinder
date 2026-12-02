package com.example.authservice.controller;

import com.example.authservice.dto.CourierResponse;
import com.example.authservice.service.UsersService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UsersController {

    private final UsersService usersService;

    public UsersController(UsersService usersService) {
        this.usersService = usersService;
    }

    @GetMapping("/couriers")
    @PreAuthorize("hasAnyRole('ADMIN', 'DISPATCHER')")
    public List<CourierResponse> getCouriers() {
        return usersService.getCouriers();
    }
}
