import Keycloak from 'keycloak-js';
import { environment } from '../config/environment';

export const keycloak = new Keycloak(
  environment.keycloak
);
