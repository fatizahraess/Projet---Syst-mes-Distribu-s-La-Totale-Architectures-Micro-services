
package net.essadiki.creditservice.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import net.essadiki.creditservice.dto.*;
import net.essadiki.creditservice.enums.CreditChannel;
import net.essadiki.creditservice.services.CreditRequestService;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/credits")
@RequiredArgsConstructor
public class CreditRequestController {

    private final CreditRequestService service;

    // CLIENT : deposer une demande
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CLIENT')")
    public CreditResponseDTO createRequest(
            @Valid @RequestBody CreditRequestDTO dto,
            @AuthenticationPrincipal Jwt jwt) {

        return service.createRequest(
                dto,
                jwt.getSubject(),
                CreditChannel.ANGULAR
        );
    }

    // CLIENT : consulter ses demandes
    @GetMapping("/my")
    @PreAuthorize("hasRole('CLIENT')")
    public List<CreditResponseDTO> getMyRequests(
            @AuthenticationPrincipal Jwt jwt) {

        return service.getClientRequests(
                jwt.getSubject());
    }

    // CLIENT : consulter une demande personnelle
    @GetMapping("/my/{reference}")
    @PreAuthorize("hasRole('CLIENT')")
    public CreditResponseDTO getMyRequest(
            @PathVariable String reference,
            @AuthenticationPrincipal Jwt jwt) {

        return service.getClientRequest(
                reference,
                jwt.getSubject());
    }

    // CONSEILLER : consulter toutes les demandes
    @GetMapping
    @PreAuthorize("hasRole('CONSEILLER')")
    public List<CreditResponseDTO> getAllRequests() {

        return service.getAllRequests();
    }

    // CONSEILLER : consulter une demande
    @GetMapping("/{reference}")
    @PreAuthorize("hasRole('CONSEILLER')")
    public CreditResponseDTO getRequest(
            @PathVariable String reference) {

        return service.getRequest(reference);
    }

    // CONSEILLER : accepter ou refuser
    @PatchMapping("/{reference}/decision")
    @PreAuthorize("hasRole('CONSEILLER')")
    public CreditResponseDTO decide(
            @PathVariable String reference,
            @Valid @RequestBody CreditDecisionDTO dto,
            @AuthenticationPrincipal Jwt jwt) {

        return service.decide(
                reference,
                dto,
                jwt.getSubject());
    }
}
