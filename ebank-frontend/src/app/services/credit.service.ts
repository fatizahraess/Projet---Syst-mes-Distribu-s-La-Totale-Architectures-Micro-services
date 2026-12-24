import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  CreditRequest,
  CreditResponse,
  CreditDecision
} from '../models/credit.model';

import { environment } from '../config/environment';

@Injectable({
  providedIn: 'root'
})
export class CreditService {

  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  createCredit(
    request: CreditRequest
  ): Observable<CreditResponse> {

    return this.http.post<CreditResponse>(
      this.apiUrl,
      request
    );
  }

  getMyCredits(): Observable<CreditResponse[]> {

    return this.http.get<CreditResponse[]>(
      `${this.apiUrl}/my`
    );
  }

  getMyCredit(
    reference: string
  ): Observable<CreditResponse> {

    return this.http.get<CreditResponse>(
      `${this.apiUrl}/my/${reference}`
    );
  }

  getAllCredits(): Observable<CreditResponse[]> {

    return this.http.get<CreditResponse[]>(
      this.apiUrl
    );
  }

  decide(
    reference: string,
    decision: CreditDecision
  ): Observable<CreditResponse> {

    return this.http.patch<CreditResponse>(
      `${this.apiUrl}/${reference}/decision`,
      decision
    );
  }
}
