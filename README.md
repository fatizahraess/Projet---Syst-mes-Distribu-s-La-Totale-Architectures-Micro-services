# E-Banking — Architecture Microservices avec Spring Cloud et Spring AI

> Projet pratique de systèmes distribués : conception d’une application bancaire reposant sur des microservices Spring Boot, la découverte de services, une API Gateway et une intégration d’assistant intelligent.

## Présentation

Ce projet illustre la mise en place d’une architecture microservices dans un contexte bancaire. Les responsabilités sont réparties entre plusieurs applications Spring Boot indépendantes : gestion des clients, gestion des comptes, découverte des services, routage et assistant conversationnel. L’application utilise **Java 21**, **Spring Boot**, **Spring Cloud**, **Spring Data JPA**, **H2**, **OpenFeign** et **Spring AI**.

La communication entre le service bancaire et le service client s’appuie sur **OpenFeign**. Les services sont référencés dans **Eureka**, tandis que **Spring Cloud Gateway** fournit un point d’entrée commun. Le module `ebank-bot` ajoute une interaction en langage naturel avec les données métiers grâce à **Spring AI** et **MCP (Model Context Protocol)**.

## Architecture

```mermaid
flowchart TD
    U[Client HTTP / Swagger] --> G[Gateway Service :9999]
    G -->|Découverte dynamique| E[Eureka Server :8761]
    G --> C[Customer Service :8056]
    G --> B[EBank Service :8057]
    A[Angular :4200] --> G
    A <-->|OIDC| K[Keycloak :8180]
    G --> CR[Credit Service :8059]
    CR --> DB[(H2 credit-db)]
    CR -.-> E
    CR -.->|Validation JWT| K
    CR -->|Événements de crédit| KF[Kafka :9092]
    KF --> N[Notification Service :8060]
    N --> ND[(H2 notifications)]
    G --> N
    N -.->|Validation JWT| K
    N -.-> E
    T[Telegram] <--> BOT
    BOT -->|MCP crédit| CR
    A -->|Association sécurisée| G
    B -->|OpenFeign| C
    C --> H1[(H2 customer-db)]
    B --> H2[(H2 accounts-db)]
    BOT[EBank Bot :8058] -->|MCP HTTP| C
    BOT -->|MCP HTTP| B
    BOT --> AI[OpenAI via Spring AI]
    D[Discord] <--> BOT
    C -.-> E
    B -.-> E
    BOT -.-> E
```

Le diagramme présente l’architecture fonctionnelle de la suite E-Bank, avec les deux parcours de dépôt, la sécurité et les échanges événementiels. Les sections suivantes décrivent les composants et les scénarios de référence.

## Modules du projet

| Module | Port | Rôle |
|---|---:|---|
| `customer-service` | `8056` | Gestion des clients et exposition d’API REST / outils MCP |
| `ebank-service` | `8057` | Gestion des comptes bancaires, récupération de clients via OpenFeign et outils MCP |
| `discovery-service` | `8761` | Annuaire de services avec Netflix Eureka |
| `gateway-service` | `9999` | Point d’entrée et routage dynamique à l’aide de la découverte de services |
| `ebank-bot` | `8058` | Assistant bancaire Spring AI, client MCP et intégration Discord |
| `credit-service` | `8059` | Gestion sécurisée des demandes de crédit |
| `ebank-frontend` | `4200` | Espaces Angular client et conseiller |
| `Keycloak` | `8180` | Authentification OIDC et rôles |
| `notification-service` | `8060` | Consommation des décisions et notifications client |
| Apache Kafka | `9092` | Transport des événements de crédit |
| `demo` | — | Module de démonstration présent dans le dépôt, distinct des services métiers documentés |

Le dépôt contient également une application racine `ebank-ms-app`. Chaque service dispose de son propre `pom.xml` et de son Maven Wrapper. Le `pom.xml` racine ne déclare pas les services avec une section `<modules>` ; on peut donc les lancer séparément.

## Technologies

- **Java 21** et **Maven** : développement et compilation.
- **Spring Boot 4.1.1** et **Spring Cloud 2025.1.3** : socle et infrastructure microservices déclarés dans les POM.
- **Spring Web MVC**, **Spring Data JPA**, **Hibernate** et **H2** : API REST et persistance.
- **Spring Cloud Netflix Eureka** : enregistrement et découverte des services.
- **Spring Cloud Gateway (WebFlux)** : routage des requêtes.
- **Spring Cloud OpenFeign** et **Resilience4j** : appels interservices et mécanisme de repli déclaré dans le client Feign.
- **Springdoc OpenAPI / Swagger UI** : exploration et test des endpoints.
- **Lombok** : génération des constructeurs, accesseurs et builders.
- **Spring AI 2.0.1**, **MCP** et **OpenAI** : assistant conversationnel et outils métier.
- **Discord** : interface complémentaire de dialogue avec le bot.

- **Angular**, **Bootstrap** et **Keycloak** : interface web, authentification OIDC et autorisation par rôles.
- **Apache Kafka et Spring Kafka** : communication événementielle.
- **Telegram Bot API et MCP** : dépôt conversationnel et suivi des crédits.
- **Docker Compose** : démarrage de l’infrastructure locale.

## Organisation des fichiers

```text
Projet---Syst-mes-Distribu-s-La-Totale-Architectures-Micro-services/
├── customer-service/
│   └── src/main/java/net/essadiki/customerservice/
│       ├── controllers/CustomerRestController.java
│       ├── entities/Customer.java
│       ├── repository/CustomerRepository.java
│       └── service/CustomerService.java
├── ebank-service/
│   └── src/main/java/net/essadiki/ebankservice/
│       ├── controllers/EbankRestController.java
│       ├── entities/BankAccount.java
│       ├── feign/CustomerRestClient.java
│       ├── repository/BankAccountRepository.java
│       └── services/EbankService.java
├── discovery-service/
├── gateway-service/
├── ebank-bot/
│   └── src/main/java/net/essadiki/ebankbot/
│       ├── agents/EbankAIAgent.java
│       ├── controllers/EbankChatbotController.java
│       └── discord/DiscordBot.java
├── credit-service/
├── notification-service/
├── ebank-frontend/
├── docker-compose.yml
├── demo/
├── src/
└── pom.xml
```

## 1. Customer Service

Le service client gère les entités `Customer` comportant les propriétés `id`, `name` et `email`. Il s’appuie sur une couche `CustomerService` et un dépôt Spring Data JPA. Au démarrage, trois clients de démonstration sont insérés : **Mohamed**, **Imane** et **Yassine**.

**Base H2 :** `jdbc:h2:mem:customer-db`  
**Adresse directe :** `http://localhost:8056`

### Endpoints REST

| Méthode | Chemin | Description |
|---|---|---|
| `GET` | `/customers` | Liste des clients |
| `GET` | `/customers/{id}` | Recherche d’un client par identifiant |
| `POST` | `/customers` | Enregistrement d’un client |

**Exemple de création :**

```bash
curl -X POST http://localhost:8056/customers \
  -H "Content-Type: application/json" \
  -d '{"name":"Sara","email":"sara@gmail.com"}'
```

La liste et les trois opérations sont visibles sur les captures du rapport (pages 1 à 3). Le service expose également ses méthodes métier comme outils MCP grâce aux annotations `@McpTool`.

### Résultats du rapport

![Liste des clients dans le navigateur](images/customer-rest.png)

*Figure 1 — Réponse JSON de `GET http://localhost:8056/customers`.*

![Endpoints Customer Service dans Swagger](images/customer-swagger.png)

*Figure 2 — Documentation des opérations `GET /customers`, `POST /customers` et `GET /customers/{id}`.*

![Résultat HTTP 200 pour la liste des clients](images/customer-swagger-response.png)

*Figure 3 — Exécution d’une requête depuis Swagger UI, avec une réponse HTTP 200.*

## 2. EBank Service

Ce service centralise les comptes bancaires. L’entité `BankAccount` comporte les champs `id`, `createdAt`, `balance`, `type` et `customerId`, ainsi qu’un objet `customer` marqué `@Transient` pour représenter les informations d’un client sans les stocker dans la table du compte.

Les comptes sont initialisés avec des identifiants UUID, une date de création, un solde et un type (`CURRENT-ACCOUNT` ou `SAVING-ACCOUNT`). Le code insère **15 comptes de démonstration** au démarrage (cinq pour chacun des trois clients) ; les valeurs des soldes et types sont générées aléatoirement.

**Base H2 :** `jdbc:h2:mem:accounts-db`  
**Adresse directe :** `http://localhost:8057`

### Endpoints REST

| Méthode | Chemin | Description |
|---|---|---|
| `GET` | `/accounts` | Liste des comptes bancaires |
| `GET` | `/accounts/{id}` | Détail d’un compte et récupération du client associé |
| `POST` | `/accounts` | Création d’un compte après vérification du client |

**Exemple de création :**

```bash
curl -X POST http://localhost:8057/accounts \
  -H "Content-Type: application/json" \
  -d '{"balance":5000,"type":"CURRENT-ACCOUNT","customerId":1}'
```

### Communication avec Customer Service

Le client `CustomerRestClient` utilise l’annotation `@FeignClient(name = "customer-service")` pour appeler `GET /customers/{id}`. Un mécanisme de repli est déclaré via l’annotation `@CircuitBreaker` de Resilience4j et une méthode `getDefaultCustomer` renvoyant un client de substitution. La présence de ce code ne garantit pas, à elle seule, que chaque scénario de panne a été testé.

### Résultats du rapport

![Endpoints EBank Service dans Swagger](images/ebank-swagger.png)

*Figure 4 — Swagger UI pour `GET /accounts`, `POST /accounts` et `GET /accounts/{id}`.*

![Réponse JSON des comptes](images/ebank-response.png)

*Figure 5 — Réponse HTTP 200 contenant les comptes bancaires, leurs soldes et les identifiants clients.*

## 3. Discovery Service — Eureka

Le serveur Eureka permet aux microservices de s’enregistrer et d’être découverts par leur nom logique. Il s’exécute sur le **port 8761**, sans s’enregistrer lui-même dans l’annuaire :

```properties
spring.application.name=discovery-service
server.port=8761
eureka.client.register-with-eureka=false
eureka.client.fetch-registry=false
```

Tableau de bord : **http://localhost:8761**.

La capture du rapport montre trois applications enregistrées et à l’état **UP** : `CUSTOMER-SERVICE`, `EBANK-SERVICE` et `GATEWAY-SERVICE`.

![Services enregistrés dans Eureka](images/eureka-dashboard.png)

*Figure 6 — Découverte des instances actives dans l’interface Eureka.*

## 4. Gateway Service

La Gateway écoute sur le **port 9999**. Son code déclare un `DiscoveryClientRouteDefinitionLocator` : les routes peuvent être déterminées à partir des services découverts, sans avoir à utiliser une adresse IP fixe pour chaque requête.

Le fichier `application.yml` contient des exemples de routes directes vers les ports 8056 et 8057, mais **ces lignes sont commentées**. Le code actif repose sur la découverte des services.

L’accès au Customer Service via le Gateway est illustré dans le rapport à l’adresse :

```text
http://localhost:9999/CUSTOMER-SERVICE/customers
```

![Accès aux clients via la Gateway](images/gateway-customers.png)

*Figure 7 — Appel du service client en passant par la Gateway.*

## 5. EBank Bot — Assistant bancaire IA

Le dossier `ebank-bot` contient un assistant conversationnel distinct des services métier. Il utilise **Spring AI** et le modèle `gpt-4o` déclaré dans la configuration pour interagir avec les données des clients et des comptes.

Le composant `EbankAIAgent` configure un `ChatClient` avec :

- des instructions pour répondre aux questions portant sur les clients et les comptes ;
- une mémoire de conversation indexée par `conversationId` ;
- des outils MCP fournis au modèle par `ToolCallbackProvider`.

Le fichier `application.properties` définit deux connexions MCP, pointant vers `http://localhost:8056/mcp` et `http://localhost:8057/mcp`. Le bot possède également un contrôleur HTTP et une intégration Discord.

### Endpoints de l’assistant

| Méthode | Chemin | Description |
|---|---|---|
| `GET` | `/chat?query=...&conversationId=...` | Réponse textuelle |
| `GET` | `/chatStream?query=...&conversationId=...` | Réponse sous forme de flux de fragments textuels |

Exemple d’appel :

```text
http://localhost:8058/chat?query=Quels%20sont%20les%20clients%20disponibles%20%3F&conversationId=demo
```

Le code prévoit aussi la réception de messages Discord et l’envoi de réponses dans le canal d’origine. **Ces fonctions sont présentes dans le dépôt, mais ne sont pas illustrées par des captures de test dans le PDF fourni.**

### Variables d’environnement nécessaires

```powershell
$env:OPENAI_API_KEY="votre-cle-api"
$env:DISCORD_TOKEN="votre-token-discord"
```

Ne publiez jamais de valeurs réelles de ces secrets dans le dépôt ou dans un rapport. Le coût et l’accès au modèle OpenAI dépendent du compte API utilisé.

## 6. Credit Service — Gestion des demandes de crédit

Le microservice `credit-service` (port **8059**) dispose d’une base H2 indépendante et persistante (`data/credit-db.mv.db`). Il gère le montant, la durée en mois, la référence, le client, le canal de dépôt, le statut, le motif et les dates de création et de décision.

Les statuts sont `PENDING`, `ACCEPTED` et `REJECTED`. Les deux canaux métier sont `ANGULAR` et `TELEGRAM`. Une décision définitive conserve son statut, son motif et sa date.

### Structure du microservice

![Structure Credit Service](images/credit-structure.png)

### Vérification du démarrage

![Enregistrement Eureka](images/credit-eureka.png)

![État du microservice](images/credit-health.png)

### API REST

| Méthode | Chemin | Accès |
|---|---|---|
| POST | `/api/credits` | CLIENT — déposer une demande |
| GET | `/api/credits/my` | CLIENT — consulter ses demandes |
| GET | `/api/credits/my/{reference}` | CLIENT — consulter sa demande |
| GET | `/api/credits` | CONSEILLER — consulter les demandes |
| PATCH | `/api/credits/{reference}/decision` | CONSEILLER — accepter ou refuser |

Exemple de corps JSON pour un dépôt :

```json
{"amount": 50000, "durationMonths": 24}
```

Les premiers tests Swagger ont été réalisés avant l’intégration de Keycloak : création HTTP 201, consultation HTTP 200 et persistance H2. L’ancien en-tête `X-Client-Id` visible dans les captures n’est pas le mécanisme d’identité à utiliser dans la version sécurisée.

![Création Swagger](images/credit-swagger-create.png)

![Consultation Swagger](images/credit-swagger-list.png)

![Persistance H2](images/credit-h2.png)

## 7. Keycloak — Authentification et sécurité

Keycloak 26.2.5 est démarré avec Docker Compose. L’application Angular utilise OpenID Connect et le flux Authorization Code avec PKCE. Le backend Spring Security valide les JWT et applique les autorisations métier ; l’identité du client doit provenir du token vérifié, et non d’un identifiant librement fourni.

| Paramètre | Valeur |
|---|---|
| Serveur | `http://localhost:8180` |
| Realm | `ebank-realm` |
| Client OIDC public | `ebank-angular` |
| Audience API | `ebank-api` |
| Redirect URI | `http://localhost:4200/*` |
| Web origin | `http://localhost:4200` |
| Rôles | `CLIENT`, `CONSEILLER` |

![Création du realm](images/keycloak-realm.png)

![Rôle client](images/keycloak-role-client.png)

![Rôle conseiller](images/keycloak-role-advisor.png)

![Configuration OIDC](images/keycloak-oidc.png)

![Audience JWT](images/keycloak-audience.png)

Les comptes de démonstration sont `client1` (CLIENT) et `conseiller1` (CONSEILLER). Créer également `client2` pour tester l’isolation des demandes. Définir les mots de passe localement, sans les publier.

## 8. Frontend Angular

L’interface Angular est accessible sur `http://localhost:4200`. Elle communique avec Credit Service via le Gateway (port 9999) et un proxy de développement. Les requêtes protégées transportent le JWT dans l’en-tête Authorization.

### Espace client

Le client authentifié peut déposer une demande en renseignant le montant et la durée, puis consulter ses demandes, références et statuts.

![Connexion Keycloak](images/angular-login.png)

![Liste des demandes du client](images/angular-client.png)

### Espace conseiller et tableau de bord

Le conseiller dispose d’une interface de consultation et de traitement des demandes. Le tableau de bord présente les nombres de demandes en attente, acceptées et refusées, ainsi que le délai moyen entre dépôt et décision, avec filtre sur la période de dépôt. Les statistiques portent sur les demandes des deux canaux.

![Gestion des demandes par le conseiller](images/angular-advisor.png)

*Écran de gestion et formulaire de traitement des demandes.*

## 9. Apache Kafka — Événements de crédit

Le contrat événementiel repose sur le topic `credit-events` et deux types d’événements :

| Événement | Déclencheur | Clé Kafka |
|---|---|---|
| `CREDIT_CREATED` | Enregistrement d’une demande Angular ou Telegram | Référence du crédit |
| `CREDIT_DECIDED` | Enregistrement de la décision du conseiller | Référence du crédit |

Chaque message contient `eventId`, `eventType`, `reference`, `clientId`, `status`, `reason`, `channel` et `timestamp`. La publication intervient après validation de la transaction H2. La référence sert à préserver l’ordre des événements d’un même crédit dans une partition.

### Configuration locale de référence

- Broker : `localhost:9092`, image `apache/kafka:3.9.1`, mode KRaft.
- Topic : `credit-events`, une partition et un facteur de réplication de 1 pour le développement.
- Producteur : sérialisation String, messages JSON, `acks=all`, idempotence activée.
- Volume Docker persistant pour les données Kafka.

```powershell
docker compose up -d kafka
docker exec ebank-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic credit-events --partitions 1 --replication-factor 1
docker exec -it ebank-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic credit-events --from-beginning --property print.key=true
```

La publication après commit ne rend pas atomiques la transaction H2 et l’envoi Kafka. Un Transactional Outbox permettrait de renforcer la fiabilité en cas de panne du broker.

## 10. Notification Service

Le rôle de `notification-service` (port de référence 8060) est de consommer les événements `CREDIT_DECIDED` et de conserver les notifications dans une base indépendante et persistante. Les événements de création ne déclenchent pas de notification de décision.

Le contrat de persistance comprend l’identifiant unique de l’événement, la référence du crédit, l’identité du client, le statut, le motif et la date. Une contrainte d’unicité sur `eventId` assure la déduplication, y compris après redémarrage. Le consommateur valide son offset après persistance réussie et utilise un groupe stable pour reprendre les messages non traités.

L’espace Angular Notifications consulte les notifications du client authentifié via la Gateway. Le backend vérifie le JWT et filtre les données par identité vérifiée.

## 11. Telegram — Association sécurisée et dépôt via MCP

Le parcours Telegram repose sur une association entre le compte Telegram et l’identité E-Bank vérifiée par Keycloak. Le protocole d’association utilise un code temporaire, à usage unique, généré depuis une session Angular authentifiée et transmis au bot. Le serveur vérifie sa validité et associe l’identifiant Telegram à l’identité du client. Un nom d’utilisateur Telegram ou un identifiant saisi librement ne constitue pas une preuve d’identité.

### Parcours de dépôt

1. Le client associe son compte Telegram depuis Angular.
2. Le bot recueille le montant et la durée en mois.
3. Le bot récapitule les informations et demande une confirmation explicite.
4. Après confirmation, un outil MCP transmet la demande à Credit Service avec l’identité associée et vérifiée.
5. Credit Service applique les mêmes validations que pour Angular, attribue une référence et le statut `PENDING`, puis publie l’événement de création.
6. Le bot communique la référence au client ; la demande apparaît dans son espace Angular.

Une annulation ou interruption avant confirmation ne doit déclencher aucun enregistrement. Le contrôle de confirmation et de propriété doit être appliqué côté serveur, indépendamment des réponses du modèle IA. Les appels interservices doivent être authentifiés et l’identité associée vérifiée côté backend.

## 12. Extension — Suivi des crédits via Telegram

L’extension retenue est le suivi des demandes depuis le chatbot. Le contrat de l’outil MCP de consultation accepte une référence et utilise l’identité issue de l’association sécurisée. Il retourne le statut de la demande, et éventuellement le motif de décision, uniquement au propriétaire. Une référence appartenant à un autre client ne doit pas divulguer de données.

Exemple de dialogue illustratif :

> Client : Quel est le statut de ma demande CR-123 ?  
> Bot : Votre demande CR-123 est acceptée.

## 13. Scénarios de démonstration et critères d’acceptation

| Scénario | Résultat attendu |
|---|---|
| Dépôt Angular avec `client1` | Référence unique, statut PENDING |
| Dépôt Telegram confirmé avec le même client | Deuxième référence, canal TELEGRAM |
| Consultation conseiller | Les deux demandes sont visibles |
| Décision motivée sur la demande Telegram | Statut et motif conservés, dashboard actualisé |
| Filtre sur la période de dépôt | Compteurs et délai moyen recalculés sur les demandes filtrées |
| Lecture de la demande par `client2` | Accès refusé, aucune donnée divulguée |
| Accès client au dashboard ou à la décision | Accès interdit côté serveur |
| Conversation Telegram interrompue avant confirmation | Aucune nouvelle demande |
| Arrêt du consommateur, décision puis redémarrage | Notification enregistrée après reprise |
| Rejeu du même événement avec le même `eventId` | Une seule notification |
| Suivi Telegram par référence | Statut de la demande du client uniquement |

## Exécution locale

### Prérequis

- **JDK 21** installé et configuré dans IntelliJ IDEA ou dans le terminal.
- **Git** pour récupérer le dépôt.
- Connexion Internet lors de la résolution initiale des dépendances Maven.
- Une clé API OpenAI et un token Discord **uniquement** pour démarrer le module `ebank-bot` avec ses intégrations configurées.

- **Docker Desktop** avec Docker Compose, **Node.js** compatible Angular 20 et **npm** pour la suite crédit.

### Cloner le dépôt

```bash
git clone https://github.com/fatizahraess/Projet---Syst-mes-Distribu-s-La-Totale-Architectures-Micro-services.git
cd Projet---Syst-mes-Distribu-s-La-Totale-Architectures-Micro-services
```

### Démarrer les services (Windows PowerShell)

Lancer chaque commande dans **un terminal distinct**, depuis la racine du dépôt, en respectant l’ordre suivant :

```powershell
cd .\discovery-service
.\mvnw.cmd spring-boot:run
```

```powershell
cd .\customer-service
.\mvnw.cmd spring-boot:run
```

```powershell
cd .\ebank-service
.\mvnw.cmd spring-boot:run
```

```powershell
cd .\gateway-service
.\mvnw.cmd spring-boot:run
```

Facultatif, avec les variables d’environnement renseignées :

```powershell
cd .\ebank-bot
.\mvnw.cmd spring-boot:run
```

**Remarque :** chaque bloc suppose un nouveau terminal ouvert à la racine du dépôt. L’ordre compte : EBank Service contacte Customer Service pour créer ses comptes de démonstration.

### Démarrer la suite crédit

Depuis la racine, créer un fichier `.env` local contenant `KEYCLOAK_ADMIN_PASSWORD` avec une valeur choisie localement, puis lancer :

```powershell
docker compose up -d keycloak kafka
```

Configurer le realm, le client OIDC, l’audience et les utilisateurs selon la section Keycloak. Dans deux nouveaux terminaux :

```powershell
cd .\credit-service
.\mvnw.cmd spring-boot:run
```

```powershell
cd .\ebank-frontend
npm ci
npm start
```

Ouvrir `http://localhost:4200`.

### Configuration de référence des notifications et de Telegram

Pour le service de notifications, utiliser le port 8060, le broker `localhost:9092`, le topic `credit-events`, un groupe consommateur stable (par exemple `credit-notifications`) et une base H2 persistante distincte. Le service doit être enregistré dans Eureka et protégé par Keycloak. Commande de lancement du module :

```powershell
cd .\notification-service
.\mvnw.cmd spring-boot:run
```

Pour le bot, renseigner localement `TELEGRAM_BOT_TOKEN` et les paramètres de connexion MCP au service de crédit, en complément des variables Spring AI. Configurer les identifiants interservices nécessaires sans publier les secrets. Démarrer le bot après les services métiers. Les noms de paramètres et chemins des nouveaux modules constituent la configuration de référence de cette architecture.

Ne pas versionner `.env`, `data/`, les caches Angular ni les répertoires de compilation.

### Vérifications rapides

| Vérification | URL |
|---|---|
| Liste des clients | `http://localhost:8056/customers` |
| Liste des comptes | `http://localhost:8057/accounts` |
| Eureka Dashboard | `http://localhost:8761` |
| Clients via Gateway (chemin illustré dans le rapport) | `http://localhost:9999/CUSTOMER-SERVICE/customers` |
| Swagger Customer Service | `http://localhost:8056/swagger-ui/index.html` |
| Swagger EBank Service | `http://localhost:8057/swagger-ui/index.html` |
| H2 Console EBank Service | `http://localhost:8057/h2-console` |
| Assistant IA (si configuré) | `http://localhost:8058/chat?query=Bonjour` |

Pour examiner une base H2, utiliser l’URL JDBC correspondant au service. Les bases configurées avec `jdbc:h2:mem:` sont **en mémoire** et sont recréées au redémarrage de l’application.

## Résultats obtenus et périmètre de validation

Le **rapport fourni (6 pages)** présente les vérifications suivantes :

1. **Customer Service :** lecture de trois clients depuis `/customers`, documentation Swagger et réponse HTTP 200 (pages 1–3).
2. **EBank Service :** documentation Swagger des routes `/accounts` et réponse HTTP 200 avec les données des comptes (pages 4–5).
3. **Discovery Service :** tableau de bord Eureka affichant `CUSTOMER-SERVICE`, `EBANK-SERVICE` et `GATEWAY-SERVICE` à l’état UP (page 5).
4. **Gateway :** récupération d’une liste de clients depuis `localhost:9999/CUSTOMER-SERVICE/customers` (page 6).

Le module Spring AI/MCP/Discord a été **identifié dans le code GitHub**, mais aucun test d’exécution correspondant n’est inclus dans les six pages du rapport partagé.

### Validation de la suite crédit

Les captures de la suite montrent le démarrage du service, les premiers tests REST et H2, la configuration Keycloak, la connexion Angular et les espaces client et conseiller. Les scénarios de démonstration de la section 13 définissent les critères d’acceptation fonctionnels et de sécurité de la suite.

## Captures d’écran

Les noms de fichiers utilisés dans ce README correspondent aux images de preuve du rapport. Pour qu’elles s’affichent sur GitHub, créer un dossier `images/` à la racine et y placer les fichiers :

```text
images/
├── customer-rest.png
├── customer-swagger.png
├── customer-swagger-response.png
├── ebank-swagger.png
├── ebank-response.png
├── eureka-dashboard.png
└── gateway-customers.png
```

Les captures supplémentaires de la suite crédit sont fournies dans le dossier `images/` de l’archive de mise à jour.

## Conclusion

La suite étend cette architecture avec un service de crédit indépendant, une authentification centralisée et des interfaces adaptées aux rôles client et conseiller. L’architecture événementielle Kafka découple les décisions de crédit et les notifications ; le parcours Telegram via MCP complète l’interface Angular et permet le suivi conversationnel.

Ce projet montre comment construire un ensemble de services Spring Boot orientés métier, accessibles directement ou par un point d’entrée Gateway, et référencés dans Eureka. La séparation des responsabilités entre clients et comptes bancaires facilite la compréhension de la communication distribuée et des mécanismes de découverte. Le module `ebank-bot` prolonge l’architecture en ajoutant une interface conversationnelle fondée sur Spring AI et les outils MCP.

---

**Dépôt GitHub :** [fatizahraess/Projet---Syst-mes-Distribu-s-La-Totale-Architectures-Micro-services](https://github.com/fatizahraess/Projet---Syst-mes-Distribu-s-La-Totale-Architectures-Micro-services)

**Contexte :** Travail pratique — systèmes distribués et architectures microservices.
