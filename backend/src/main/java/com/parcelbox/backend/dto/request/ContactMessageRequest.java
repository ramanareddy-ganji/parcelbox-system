package com.parcelbox.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ContactMessageRequest {
    @NotBlank
    @Size(max = 200)
    private String fullName;

    @NotBlank
    @Email
    private String email;

    @Size(max = 20)
    private String phone;

    @Size(max = 255)
    private String subject;

    @NotBlank
    @Size(max = 2000)
    private String message;
}
