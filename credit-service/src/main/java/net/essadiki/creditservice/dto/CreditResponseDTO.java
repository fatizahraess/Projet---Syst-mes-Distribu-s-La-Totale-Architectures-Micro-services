package net.essadiki.creditservice.dto;

import net.essadiki.creditservice.enums.CreditChannel;
import net.essadiki.creditservice.enums.CreditStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record CreditResponseDTO(
        String reference,
        String clientId,
        BigDecimal amount,
        Integer durationMonths,
        CreditStatus status,
        CreditChannel channel,
        String reason,
        Instant createdAt,
        Instant decidedAt,
        String advisorId
) {}