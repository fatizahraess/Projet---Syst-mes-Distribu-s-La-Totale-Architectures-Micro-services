import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CreditService } from '../../../services/credit.service';
import { CreditResponse } from '../../../models/credit.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {

  private creditService = inject(CreditService);

  credits: CreditResponse[] = [];

  startDate = '';
  endDate = '';
  error = '';
  loading = false;

  ngOnInit(): void {
    this.loadCredits();
  }

  loadCredits(): void {
    this.loading = true;
    this.error = '';

    this.creditService.getAllCredits().subscribe({
      next: data => {
        this.credits = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur de chargement du dashboard.';
        this.loading = false;
      }
    });
  }

  get filteredCredits(): CreditResponse[] {

    return this.credits.filter(credit => {

      const date = new Date(credit.createdAt);

      const start = this.startDate
        ? new Date(this.startDate + 'T00:00:00')
        : null;

      const end = this.endDate
        ? new Date(this.endDate + 'T23:59:59.999')
        : null;

      return (!start || date >= start)
          && (!end || date <= end);
    });
  }

  get pending(): number {
    return this.filteredCredits.filter(
      c => c.status === 'PENDING'
    ).length;
  }

  get accepted(): number {
    return this.filteredCredits.filter(
      c => c.status === 'ACCEPTED'
    ).length;
  }

  get rejected(): number {
    return this.filteredCredits.filter(
      c => c.status === 'REJECTED'
    ).length;
  }

  get averageDelay(): number | null {

    const processed = this.filteredCredits.filter(
      c => c.status !== 'PENDING' && c.decidedAt
    );

    if (processed.length === 0) return null;

    const total = processed.reduce((sum, credit) => {

      const created = new Date(credit.createdAt).getTime();
      const decided = new Date(credit.decidedAt!).getTime();

      return sum + (decided - created) / 60000;

    }, 0);

    return total / processed.length;
  }

  get angularCount(): number {
    return this.filteredCredits.filter(
      c => c.channel === 'ANGULAR'
    ).length;
  }

  get telegramCount(): number {
    return this.filteredCredits.filter(
      c => c.channel === 'TELEGRAM'
    ).length;
  }

  reset(): void {
    this.startDate = '';
    this.endDate = '';
  }
}
