package com.example.authservice.service;

import com.example.authservice.dto.CourierResponse;
import com.example.authservice.model.UserRole;
import com.example.authservice.repository.UsersRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UsersService {

    private final UsersRepository usersRepository;

    public UsersService(UsersRepository usersRepository) {
        this.usersRepository = usersRepository;
    }

    @Transactional(readOnly = true)
    public List<CourierResponse> getCouriers() {
        return usersRepository.findByRoleOrderBySurnameAscNameAsc(UserRole.COURIER)
                .stream()
                .map(CourierResponse::from)
                .toList();
    }
}
