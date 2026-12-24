import { Injectable } from '@angular/core';
import { keycloak } from './keycloak';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  async init(): Promise<void> {

    await keycloak.init({
      onLoad: 'login-required',
      pkceMethod: 'S256',
      checkLoginIframe: false
    });
  }

  isAuthenticated(): boolean {
    return keycloak.authenticated ?? false;
  }

  hasRole(role: string): boolean {
    return keycloak.hasRealmRole(role);
  }

  get username(): string {
    return keycloak.tokenParsed?.['preferred_username'] ?? '';
  }

  async getToken(): Promise<string> {
    await keycloak.updateToken(30);

    if (!keycloak.token) {
      throw new Error('Token indisponible');
    }

    return keycloak.token;
  }

  login(): Promise<void> {
    return keycloak.login();
  }

  logout(): Promise<void> {
    return keycloak.logout({
      redirectUri: window.location.origin
    });
  }
}
