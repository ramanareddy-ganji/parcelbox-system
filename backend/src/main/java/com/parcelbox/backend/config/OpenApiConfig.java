package com.parcelbox.backend.config;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.*;
import io.swagger.v3.oas.models.security.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("ParcelBox International Couriers API")
                .description("REST API for Parcel Box International Couriers Management System\n\n" +
                    "**Company:** Parcel Box International Couriers\n" +
                    "**Address:** 9-11-677, 11th Lane Extension, Syamalanagar, Guntur - 522006\n" +
                    "**Phone:** 9640314444 / 9640316666\n" +
                    "**Email:** parcelboxcourier@gmail.com")
                .version("1.0.0")
                .contact(new Contact()
                    .name("ParcelBox Support")
                    .email("parcelboxcourier@gmail.com")
                    .url("https://parcelbox.in"))
                .license(new License().name("Private").url("")))
            .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
            .components(new Components()
                .addSecuritySchemes("bearerAuth",
                    new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")
                        .name("bearerAuth")));
    }
}
