
package net.essadiki.creditservice.entities;

import jakarta.persistence.*;
import lombok.*;
import net.essadiki.creditservice.enums.CreditChannel;
import net.essadiki.creditservice.enums.CreditStatus;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "credit_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreditRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, updatable = false)
    private String reference;

    @Column(nullable = false, updatable = false)
    private String clientId;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false)
    private Integer durationMonths;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CreditStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private CreditChannel channel;

    @Column(length = 1000)
    private String reason;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    private Instant decidedAt;

    private String advisorId;

    @Version
    private Long version;
}
