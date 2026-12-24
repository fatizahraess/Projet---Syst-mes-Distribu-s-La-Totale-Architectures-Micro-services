
package net.essadiki.creditservice.services;

import lombok.RequiredArgsConstructor;
import net.essadiki.creditservice.dto.*;
import net.essadiki.creditservice.entities.CreditRequest;
import net.essadiki.creditservice.enums.*;
import net.essadiki.creditservice.repositories.CreditRequestRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CreditRequestService {

    private final CreditRequestRepository repository;

    // Deposer une demande
    @Transactional
    public CreditResponseDTO createRequest(
            CreditRequestDTO dto,
            String clientId,
            CreditChannel channel) {

        CreditRequest request = CreditRequest.builder()
                .reference("CR-" + UUID.randomUUID())
                .clientId(clientId)
                .amount(dto.amount())
                .durationMonths(dto.durationMonths())
                .status(CreditStatus.PENDING)
                .channel(channel)
                .createdAt(Instant.now())
                .build();

        return toDTO(repository.save(request));
    }

    // Consulter les demandes d'un client
    public List<CreditResponseDTO> getClientRequests(
            String clientId) {

        return repository
                .findByClientIdOrderByCreatedAtDesc(clientId)
                .stream()
                .map(this::toDTO)
                .toList();
    }

    // Consulter une demande appartenant au client
    public CreditResponseDTO getClientRequest(
            String reference, String clientId) {

        CreditRequest request = repository
                .findByReferenceAndClientId(reference, clientId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Demande introuvable"));

        return toDTO(request);
    }

    // Consulter toutes les demandes
    public List<CreditResponseDTO> getAllRequests() {

        return repository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    // Consulter une demande par reference
    public CreditResponseDTO getRequest(String reference) {

        return toDTO(findRequest(reference));
    }

    // Accepter ou refuser une demande
    @Transactional
    public CreditResponseDTO decide(
            String reference,
            CreditDecisionDTO dto,
            String advisorId) {

        CreditRequest request = findRequest(reference);

        if (request.getStatus() != CreditStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cette demande a deja ete traitee");
        }

        if (dto.status() != CreditStatus.ACCEPTED
                && dto.status() != CreditStatus.REJECTED) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Decision invalide");
        }

        request.setStatus(dto.status());
        request.setReason(dto.reason());
        request.setAdvisorId(advisorId);
        request.setDecidedAt(Instant.now());

        return toDTO(repository.save(request));
    }

    private CreditRequest findRequest(String reference) {

        return repository.findByReference(reference)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Demande introuvable"));
    }

    // Conversion Entity vers DTO
    private CreditResponseDTO toDTO(CreditRequest request) {

        return new CreditResponseDTO(
                request.getReference(),
                request.getClientId(),
                request.getAmount(),
                request.getDurationMonths(),
                request.getStatus(),
                request.getChannel(),
                request.getReason(),
                request.getCreatedAt(),
                request.getDecidedAt(),
                request.getAdvisorId()
        );
    }
}
