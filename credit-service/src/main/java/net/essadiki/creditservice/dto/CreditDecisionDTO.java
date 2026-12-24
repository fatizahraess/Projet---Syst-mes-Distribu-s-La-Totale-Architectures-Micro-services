package net.essadiki.creditservice.dto;

import jakarta.validation.constraints.*;
import net.essadiki.creditservice.enums.CreditStatus;

public record CreditDecisionDTO(

        @NotNull
        CreditStatus status,

        @NotBlank
        @Size(max = 1000)
        String reason

) {}