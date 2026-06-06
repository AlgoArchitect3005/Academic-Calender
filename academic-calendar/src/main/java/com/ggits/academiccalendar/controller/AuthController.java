package com.ggits.academiccalendar.controller;

import com.ggits.academiccalendar.dto.*;
import com.ggits.academiccalendar.dto.request.LoginRequest;
import com.ggits.academiccalendar.dto.request.RegisterRequest;
import com.ggits.academiccalendar.dto.response.LoginResponse;
import com.ggits.academiccalendar.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register/admin")
    public ResponseEntity<String> registerAdmin(@RequestBody RegisterRequest request) {

        authService.registerAdmin(request);
        return ResponseEntity.ok("Admin registered successfully");
    }

    @PostMapping("/register/student")
    public ResponseEntity<String> registerStudent(@RequestBody RegisterRequest request) {

        authService.registerStudent(request);
        return ResponseEntity.ok("Student registered successfully");
    }
}