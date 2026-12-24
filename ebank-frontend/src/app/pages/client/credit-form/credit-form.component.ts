import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { CreditService } from '../../../services/credit.service';

import {
  CreditRequest,
  CreditResponse
} from '../../../models/credit.model';

@Component({
  selector: 'app-credit-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './credit-form.component.html'
})
export class CreditFormComponent {

  private creditService = inject(CreditService);

  request: CreditRequest = {
    amount: 0,
    durationMonths: 12
  };

  result: CreditResponse | null = null;

  loading = false;
  confirmation = false;
  error = '';

  submit(): void {

    if (!this.confirmation || this.loading) {
      return;
    }

    this.loading = true;
    this.error = '';

    this.creditService.createCredit(this.request)
      .subscribe({
        next: response => {
          this.result = response;
          this.loading = false;
          this.confirmation = false;
        },
        error: () => {
          this.error = 'Impossible de déposer la demande.';
          this.loading = false;
        }
      });
  }
}
