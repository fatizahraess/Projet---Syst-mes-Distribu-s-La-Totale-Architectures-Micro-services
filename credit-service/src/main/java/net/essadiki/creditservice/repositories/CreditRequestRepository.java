
package net.essadiki.creditservice.repositories;

import net.essadiki.creditservice.entities.CreditRequest;
import net.essadiki.creditservice.enums.CreditStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface CreditRequestRepository
        extends JpaRepository<CreditRequest, Long> {

    Optional<CreditRequest> findByReference(String reference);

    Optional<CreditRequest> findByReferenceAndClientId(
            String reference, String clientId);

    List<CreditRequest> findByClientIdOrderByCreatedAtDesc(
            String clientId);

    List<CreditRequest> findAllByOrderByCreatedAtDesc();

    List<CreditRequest> findByStatus(CreditStatus status);

    List<CreditRequest> findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(
            Instant start, Instant end);
}
