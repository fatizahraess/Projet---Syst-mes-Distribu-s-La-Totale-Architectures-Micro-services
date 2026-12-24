import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CreditService } from '../../../services/credit.service';

import {
  CreditResponse,
  CreditDecision
} from '../../../models/credit.model';

@Component({
  selector: 'app-credit-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './credit-requests.component.html'
})
export class CreditRequestsComponent implements OnInit {

  private creditService = inject(CreditService);

  credits: CreditResponse[] = [];
  selectedCredit: CreditResponse | null = null;

  decision: CreditDecision = {
    status: 'ACCEPTED',
    reason: ''
  };

  loading = false;
  error = '';
  success = '';

  ngOnInit(): void {
    this.loadCredits();
  }

  loadCredits(): void {

    this.creditService.getAllCredits().subscribe({
      next: data => this.credits = data,
      error: () => {
        this.error = 'Impossible de charger les demandes.';
      }
    });
  }

  selectCredit(credit: CreditResponse): void {

    this.selectedCredit = credit;

    this.decision = {
      status: 'ACCEPTED',
      reason: ''
    };

    this.error = '';
    this.success = '';
  }

  submitDecision(): void {

    if (!this.selectedCredit ||
        !this.decision.reason.trim() ||
        this.loading) {
      return;
    }

    this.loading = true;

    this.creditService.decide(
      this.selectedCredit.reference,
      this.decision
    ).subscribe({

      next: () => {
        this.success = 'Décision enregistrée avec succès.';
        this.selectedCredit = null;
        this.loading = false;
        this.loadCredits();
      },

      error: () => {
        this.error = 'Impossible de traiter cette demande.';
        this.loading = false;
      }
    });
  }
}
