package com.ggits.academiccalendar.dto.response;
import lombok.*;
import com.ggits.academiccalendar.enums.Role;
@Data
public class LoginResponse {
    private String token;
    private String name;
    private Role role;
}
