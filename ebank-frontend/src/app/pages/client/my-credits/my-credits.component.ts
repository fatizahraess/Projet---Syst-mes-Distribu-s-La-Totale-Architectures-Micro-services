import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { CreditService } from '../../../services/credit.service';
import { CreditResponse } from '../../../models/credit.model';

@Component({
  selector: 'app-my-credits',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-credits.component.html'
})
export class MyCreditsComponent implements OnInit {

  private creditService = inject(CreditService);

  credits: CreditResponse[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.loadCredits();
  }

  loadCredits(): void {

    this.loading = true;
    this.error = '';

    this.creditService.getMyCredits().subscribe({
      next: data => {
        this.credits = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur de chargement des demandes.';
        this.loading = false;
      }
    });
  }

  statusLabel(status: string): string {

    switch (status) {
      case 'PENDING': return 'En attente';
      case 'ACCEPTED': return 'Acceptée';
      case 'REJECTED': return 'Refusée';
      default: return status;
    }
  }
}
