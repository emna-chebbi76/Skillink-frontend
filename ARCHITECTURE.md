# 🏗️ GUIDE D'ARCHITECTURE - KHEDMA PRO (VoisinPro)

## 📊 Vue d'ensemble: Comment tout s'assemblage

```
┌──────────────────────────────────────────────────────┐
│                   APPLICATION KHEDMA                 │
└──────────────────────────────────────────────────────┘

┌─ BROWSER (Utilisateur) ──────────────────────────────┐
│                                                      │
│  ┌────────────────────────────────────────────────┐  │
│  │        Angular SPA (Single Page App)           │  │
│  │                                                 │  │
│  │  ┌─────────────┐  ┌──────────────────────┐    │  │
│  │  │  Components │  │  Smart Components    │    │  │
│  │  │  (UI)       │→ │  (Container Logic)   │    │  │
│  │  └─────────────┘  └──────────────────────┘    │  │
│  │        ↓                    ↓                   │  │
│  │  ┌──────────────────────────────────────────┐  │  │
│  │  │          Services (Business Logic)       │  │  │
│  │  │                                          │  │  │
│  │  │  ┌─────────────┬─────────────────────┐  │  │  │
│  │  │  │ AuthService │ ServiceService ...  │  │  │  │
│  │  │  └──────┬──────┴──────────┬──────────┘  │  │  │
│  │  └─────────┼─────────────────┼─────────────┘  │  │
│  │            ↓                 ↓                 │  │
│  └────────────┼─────────────────┼─────────────────┘  │
│              │                 │                    │
│              │    HTTP Client   │                    │
│              │    + Interceptor │                    │
│              │    + JWT Token   │                    │
└──────────────┼─────────────────┼────────────────────┘
               ↓                 ↓
    
┌──────────────────────────────────────────────────────┐
│            BACKEND API (Node/Spring/Laravel)         │
│                                                      │
│  Routes:                                             │
│  - POST /auth/login    → JWT Token                  │
│  - GET  /users         → Liste users                │
│  - POST /services      → Créer service              │
│  - GET  /reservations  → Liste réservations         │
│                                                      │
│         Base de données (SQL/MongoDB)                │
│  - Users              - Services                    │
│  - Reservations       - Messages                    │
│  - Reviews            - Categories                  │
└──────────────────────────────────────────────────────┘
```

---

## 🗂️ STRUCTURE DES DOSSIERS

```
src/
├── app/
│   ├── 🔒 core/                          # Singleton services
│   │   ├── models/
│   │   │   ├── user.model.ts            # Interface User
│   │   │   ├── service.model.ts         # Interface Service
│   │   │   └── reservation.model.ts     # Interface Reservation
│   │   │
│   │   ├── services/
│   │   │   ├── auth.service.ts          # Authentification
│   │   │   ├── user.service.ts          # CRUD Utilisateurs
│   │   │   ├── service.service.ts       # CRUD Services
│   │   │   └── booking.service.ts       # CRUD Réservations
│   │   │
│   │   ├── guards/
│   │   │   ├── auth.guard.ts            # Protéger routes (connecté?)
│   │   │   └── admin.guard.ts           # Protéger routes (admin?)
│   │   │
│   │   └── interceptors/
│   │       └── auth.interceptor.ts      # Ajouter JWT automatiquement
│   │
│   ├── 🎯 shared/                        # Composants réutilisables
│   │   ├── components/
│   │   │   ├── navbar/
│   │   │   │   ├── navbar.component.ts
│   │   │   │   ├── navbar.component.html
│   │   │   │   └── navbar.component.scss
│   │   │   │
│   │   │   ├── footer/
│   │   │   │
│   │   │   ├── modals/                  # Composants modales
│   │   │   │   ├── confirm-modal/
│   │   │   │   └── alert-modal/
│   │   │   │
│   │   │   └── loading/                 # Spinner, skeleton
│   │   │
│   │   └── pipes/
│   │       └── currency.pipe.ts         # Format monnaie
│   │
│   ├── 📄 pages/                         # Pages complètes (Lazy Loaded)
│   │   ├── pages.module.ts              # Regroupe toutes les pages
│   │   ├── pages-routing.module.ts      # Routes des pages
│   │   ├── home/
│   │   ├── explorer/
│   │   ├── ...
│   │
│   ├── 🎨 styles/
│   │   ├── variables.scss               # Couleurs, espacements
│   │   ├── mixins.scss                  # Fonctions SCSS
│   │   └── animations.scss              # Keyframes
│   │
│   ├── app.module.ts                    # Module principal
│   ├── app-routing.module.ts            # Routes + guards
│   ├── app.component.ts                 # Composant racine
│   ├── app.component.html               # Layout racine
│   └── app.component.scss               # Styles racine
│
├── environments/
│   ├── environment.ts                   # Dev config
│   └── environment.prod.ts              # Prod config
│
├── assets/                              # Images, icônes
└── index.html                           # Point d'entrée
```

---

## 🔄 FLUX DE DONNÉES DANS L'APP

### Exemple 1: Un utilisateur se connecte

```
┌─────────────────────────────────────────────────────────────────┐
│  1. UTILISATEUR TAPE EMAIL + PASSWORD DANS LE FORMULAIRE      │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│  2. LOGIN.COMPONENT.TS CAPTURE L'ÉVÉNEMENT (ngSubmit)          │
│     - Valide le formulaire                                      │
│     - Appelle authService.login(email, password)               │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│  3. AUTH.SERVICE.TS ENVOIE LA REQUÊTE                           │
│     - POST /auth/login                                          │
│     - Headers: Content-Type: application/json                   │
│     - Body: { email, password }                                │
└─────────────────────────────────────────────────────────────────┘
                            ↓
        📡 INTERNET - REQUÊTE HTTP À L'BACKEND
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│  4. BACKEND REÇOIT ET RÉPOND                                    │
│     - Vérifie email et password en BD                          │
│     - Génère un JWT Token                                      │
│     - Répond: { token: "...", user: {...} }                   │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│  5. AUTH.SERVICE REÇOIT LA RÉPONSE                             │
│     - Stocke token dans localStorage                           │
│     - Met à jour currentUser BehaviorSubject                   │
│     - Retourne l'observable au composant                       │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│  6. LOGIN.COMPONENT REÇOIT LES DONNÉES                         │
│     - Ferme le modal du formulaire                             │
│     - Redirige vers /explorer                                  │
└─────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────┐
│  7. TOUT L'APP SE MET À JOUR AUTOMATIQUEMENT                   │
│     - Navbar voit currentUser = pas null                       │
│     - Affiche le dropdown utilisateur                          │
│     - Autres composants qui écoutent currentUser s'actualisent │
└─────────────────────────────────────────────────────────────────┘
```

**Code correspondant:**

```typescript
// login.component.ts
onSubmit() {
  this.authService.login(this.email, this.password)
    .subscribe({
      next: () => this.router.navigate(['/explorer']),
      error: (err) => this.errorMessage = err
    });
}

// auth.service.ts
login(email: string, password: string): Observable<any> {
  return this.http.post('/auth/login', { email, password })
    .pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        this.currentUser.next(response.user);  // 🔔 Notifie tous les observateurs
      })
    );
}

// navbar.component.ts (écout automatic les changements)
ngOnInit() {
  this.authService.currentUser.subscribe(user => {
    this.currentUser = user;  // navbar se met à jour automatiquement
  });
}
```

---

### Exemple 2: Chercher des services

```
UTILISATEUR TAPE "Plomberie" DANS LE CHAMP RECHERCHE
                            ↓
EXPLORER.COMPONENT.TS DÉTECTE LA SAISIE (onSearchChange)
                            ↓
APPELLE serviceService.searchServices("Plomberie")
                            ↓
SERVICE.SERVICE.TS ENVOIE: GET /services?search=Plomberie
                            ↓
AUTH.INTERCEPTOR AJOUTE LE TOKEN JWT AUTOMATIQUEMENT
                            ↓
BACKEND REÇOIT ET CHERCHE EN BD
                            ↓
RÉPOND AVEC LA LISTE DE SERVICES
                            ↓
EXPLORER.COMPONENT AFFICHE LES RÉSULTATS
```

---

## 🔐 SÉCURITÉ: Authentification JWT

### Comment fonctionne JWT?

```
1. UTILISATEUR SE CONNECTE
   ↓
2. BACKEND GÉNÈRE UN TOKEN JWT = "xxxxx.yyyyy.zzzzz"
   - Part 1 (Header): Algorithme
   - Part 2 (Payload): Données utilisateur
   - Part 3 (Signature): Certificat du serveur
   ↓
3. CLIENT STOCKE LE TOKEN DANS localStorage
   ↓
4. CLIENT ENVOIE LE TOKEN DANS CHAQUE REQUÊTE
   Authorization: Bearer xxxxx.yyyyy.zzzzz
   ↓
5. BACKEND REÇOIT ET VÉRIFIE LA SIGNATURE
   - Si signature valide → Requête acceptée
   - Si signature invalide → Requête rejetée (401 Unauthorized)
   ↓
6. SI TOKEN EXPIRÉ APRÈS 24H
   - Client reçoit 401
   - Client supprime le token
   - Utilisateur rediriré vers /login
```

**Implementation dans notre app:**

```typescript
// 1. AUTH.INTERCEPTOR.TS - Ajouter JWT automatiquement
intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
  const token = localStorage.getItem('token');
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
  return next.handle(req);
}

// 2. AUTH.GUARD.TS - Protéger les routes
canActivate(): boolean {
  if (this.authService.isAuthenticated()) {
    return true;   // ✅ Accès autorisé
  } else {
    this.router.navigate(['/login']);
    return false;  // ❌ Accès refusé
  }
}

// 3. APP-ROUTING.MODULE.TS - Utiliser le guard
{
  path: 'reservations',
  component: ReservationsComponent,
  canActivate: [AuthGuard]  // ← Protection!
}
```

---

## 🗄️ GESTION DE L'ÉTAT AVEC BEHAVIORSUBJECT

### Qu'est-ce qu'un BehaviorSubject?

Un BehaviorSubject = une "boîte" qui contient une valeur et notifie tous ceux qui l'écoutent quand la valeur change.

```typescript
// auth.service.ts
private currentUserSubject = new BehaviorSubject<User | null>(null);
public currentUser$ = this.currentUserSubject.asObservable();

// Quand l'utilisateur se connecte:
login(email, password) {
  // ...
  this.currentUserSubject.next(user);  // 🔔 Notifier tous les observateurs
}

// Quand l'utilisateur se déconnecte:
logout() {
  this.currentUserSubject.next(null);  // 🔔 Notifier tous les observateurs
}
```

**Qui écoute?**

```typescript
// navbar.component.ts
ngOnInit() {
  this.authService.currentUser$.subscribe(user => {
    this.currentUser = user;  // Navbar se met à jour
  });
}

// explorer.component.ts
ngOnInit() {
  this.authService.currentUser$.subscribe(user => {
    if (user?.role === 'prestataire') {
      // Afficher les options prestataire
    }
  });
}

// TOUTES les autres pages s'actualisent automatiquement!
```

**Avantage:** Une seule source de vérité! 🎯

---

## 🎨 DESIGN SYSTEM: VoisinPro

### Palette de couleurs

```
┌────────────────────────────────────────┐
│         COULEURS PRIMAIRES             │
├────────────────────────────────────────┤
│ Vert        | #22C55E  ← Boutons CTA  │
│ Vert-Dark   | #16A34A  ← Hover        │
│ Vert-Light  | #DCFCE7  ← Backgrounds │
│ Vert-Mid    | #86EFAC  ← Borders     │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│      COULEURS SECONDAIRES              │
├────────────────────────────────────────┤
│ Ambre      | #F59E0B  ← Warning       │
│ Bleu       | #3B82F6  ← Info          │
│ Rouge      | #EF4444  ← Danger        │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│      COULEURS NEUTRES                  │
├────────────────────────────────────────┤
│ Texte      | #1F2937  ← Principal     │
│ Texte 2    | #6B7280  ← Secondaire    │
│ Texte 3    | #9CA3AF  ← Tertaire      │
│ Bordure    | #E5E7EB  ← Séparation    │
│ Fond       | #F9FAFB  ← Background    │
│ Surface    | #FFFFFF  ← Cartes        │
└────────────────────────────────────────┘
```

### Polices

```
Titres: DM Serif Display (élégant, classique)
Corps:  DM Sans (moderne, lisible)

Tailles:
- h1: 48px (titles)
- h2: 36px (sections)
- h3: 22px (sous-sections)
- p:  14px (texte)
- sm: 12px (labels)
```

### Espacements (8px Grid)

```
xs: 4px    (very small gaps)
sm: 8px    (small gaps)
md: 12px   (normal gaps)
lg: 16px   (large gaps)
xl: 24px   (very large gaps)
2xl: 32px  (extra large gaps)
3xl: 48px  (massive gaps)

Utilisation: padding: var(--spacing-lg);
```

---

## ✅ CHECKLIST DE DÉPLOIEMENT

Avant de lancer en production:

- [ ] Remplacer `environment.ts` par `environment.prod.ts`
- [ ] Vérifier toutes les variables d'environnement
- [ ] Builder: `ng build --prod`
- [ ] Tester les routes protégées
- [ ] Tester les 3 rôles (client, prestataire, admin)
- [ ] Tester responsive (mobile, tablet, desktop)
- [ ] Vérifier les performances (Lighthouse)
- [ ] S'assurer que le JWT expire correctement
- [ ] Tester la déconnexion
- [ ] Vérifier les messages d'erreur
- [ ] Tester sur plusieurs navigateurs

---

## 🚀 COMMANDES UTILES

```bash
# Démarrer le serveur de dev
npm start
# ou
ng serve

# Créer un nouveau composant (Page)
ng generate component pages/ma-page
# Note: N'oubliez pas de l'ajouter aux 'declarations' de PagesModule 
# et de définir sa route dans PagesRoutingModule.

# Créer un service
ng generate service core/services/mon-service
# ou (raccourci)
ng g s core/services/mon-service

# Builder pour la production
ng build --prod

# Lancer les tests unitaires
ng test

# Linter le code (vérifier la qualité)
ng lint
```

---

## 📚 RESSOURCES

- **Docs officielles Angular**: https://angular.io/docs
- **RxJS**: https://rxjs.dev/
- **Material Design**: https://material.angular.io/
- **Tailwind CSS**: https://tailwindcss.com/

