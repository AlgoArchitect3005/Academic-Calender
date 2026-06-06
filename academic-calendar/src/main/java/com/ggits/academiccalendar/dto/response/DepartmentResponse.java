// DepartmentResponse.java
package com.ggits.academiccalendar.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class DepartmentResponse {
    private Long id;
    private String name;
    private String code;
    private LocalDateTime createdAt;
}