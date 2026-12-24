package net.essadiki.creditservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CreditRequestDTO(

        @NotNull
        @DecimalMin("0.01")
        @Digits(integer = 17, fraction = 2)
        BigDecimal amount,

        @NotNull
        @Positive
        Integer durationMonths

) {}