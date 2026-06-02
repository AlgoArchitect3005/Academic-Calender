package com.ggits.academiccalendar.dto;
import lombok.*;
import com.ggits.academiccalendar.enums.Role;
@Data
public class LoginResponse {
    private String token;
    private String name;
    private Role role;
}
