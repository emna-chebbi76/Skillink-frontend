# 📋 CHECKLIST COMPOSANTS & PAGES

## 🏗️ COMPOSANTS PARTAGÉS (Shared)

### ✅ Navbar
- [x] `navbar.component.ts` - TypeScript avec animations
- [x] `navbar.component.html` - Template professionnel
- [x] `navbar.component.scss` - Styles VoisinPro
- **Status**: ✅ **COMPLÉTÉ**
- **Utilisation**: Toutes les pages
- **Fonctionnalités**:
  - Logo avec icône
  - Navigation menu (public/privé)
  - User dropdown menu
  - Mobile hamburger
  - Animations smooth

### ✅ Footer
- [x] `footer.component.ts` - TypeScript simple
- [x] `footer.component.html` - Layout 4 colonnes
- [x] `footer.component.scss` - Styles responsive
- **Status**: ✅ **COMPLÉTÉ**
- **Utilisation**: Toutes les pages
- **Fonctionnalités**:
  - Brand column
  - Product links
  - Company links
  - Support links
  - Social links
  - Language selector
  - Copyright

---

## 📄 PAGES (Pages)

### 🏠 Home Page
- [ ] `home.component.ts`
- [ ] `home.component.html`
- [ ] `home.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/`
- **Accès**: Public
- **Sections requises**:
  - Hero section
  - 4-step process
  - Categories grid (6 items)
  - Popular services grid
  - Stats (3 KPIs)
  - Testimonials
  - CTA section

**Dépendance**: serviceService.getPopular()

---

### 🔍 Explorer Page
- [ ] `explorer.component.ts`
- [ ] `explorer.component.html`
- [ ] `explorer.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/explorer`
- **Accès**: Public
- **Layout**:
  - Search + Filters sidebar (left)
  - Services grid (center)
  - Map panel (right, optional)
- **Fonctionnalités**:
  - Search by name
  - Filter by category
  - Filter by city
  - Filter by price range
  - Sort by (popularity, price, rating)
  - Infinite scroll

**Dépendance**: serviceService.searchServices(), categoryService.getAll()

---

### 🎯 Service Detail Page
- [ ] `service-detail.component.ts`
- [ ] `service-detail.component.html`
- [ ] `service-detail.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/service/:id`
- **Accès**: Public
- **Sections**:
  - Service title + rating
  - Provider info card
  - Photo gallery
  - Service description
  - Reviews section
  - Booking sidebar
  - Map (location)

**Dépendance**: serviceService.getById(), reviewService.getByServiceId()

---

### 👤 Profile Page
- [ ] `profile.component.ts`
- [ ] `profile.component.html`
- [ ] `profile.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/profile`
- **Accès**: Authentifié
- **Sections**:
  - User info card
  - Stats (reviews, bookings, etc.)
  - Edit profile button
  - Avatar upload
  - My services list (if prestataire)
  - My bookings list
  - Reviews left by me

**Dépendance**: userService.getProfile(), serviceService.getByUserId()

---

### 📅 Reservations Page
- [ ] `reservations.component.ts`
- [ ] `reservations.component.html`
- [ ] `reservations.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/reservations`
- **Accès**: Authentifié
- **Fonctionnalités**:
  - List mes réservations
  - Filter by status (pending, confirmed, completed, cancelled)
  - Sort by date
  - Detail view avec options (confirm, cancel, leave review)
  - Pagination

**Dépendance**: reservationService.getMyReservations()

---

### 🛠️ Service Management Page (Prestataire)
- [ ] `mes-services.component.ts`
- [ ] `mes-services.component.html`
- [ ] `mes-services.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/mes-services`
- **Accès**: Prestataire uniquement
- **Fonctionnalités**:
  - List mes services
  - Create new service button
  - Edit service button
  - Delete service button
  - View service stats (bookings, reviews)
  - Filter by status (active, inactive)

**Dépendance**: serviceService.getMyServices(), serviceService.delete()

---

### ➕ Service Form
- [ ] `service-form.component.ts` (modal or full page)
- [ ] `service-form.component.html`
- [ ] `service-form.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/service-form/:id?` (optional ID for edit)
- **Accès**: Prestataire uniquement
- **Formulaire**:
  - Title (required)
  - Description (required)
  - Category (dropdown)
  - Price/hour (number)
  - Duration (select)
  - Location (autocomplete)
  - Photos (file upload)
  - Availability (schedule picker)
  - Tags

**Dépendance**: serviceService.create(), serviceService.update(), categoryService.getAll()

---

### 📊 Dashboard (Prestataire)
- [ ] `dashboard.component.ts`
- [ ] `dashboard.component.html`
- [ ] `dashboard.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/dashboard`
- **Accès**: Prestataire uniquement
- **Sections**:
  - KPIs (revenue, bookings, reviews, rating)
  - Revenue chart
  - Bookings per month chart
  - Recent bookings list
  - Top services
  - Notifications

**Dépendance**: dashboardService.getMetrics(), chartService

---

### 💬 Messaging Page
- [ ] `messaging.component.ts`
- [ ] `messaging.component.html`
- [ ] `messaging.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/messaging`
- **Accès**: Authentifié
- **Layout**:
  - Conversations list (left sidebar)
  - Chat window (main)
  - User info (right sidebar, optional)
- **Fonctionnalités**:
  - Send message
  - Receive message (WebSocket)
  - Unread badge
  - Search conversations
  - Delete conversation

**Dépendance**: messageService.getConversations(), WebSocket service

---

### 🔐 Admin Panel
- [ ] `admin.component.ts`
- [ ] `admin.component.html`
- [ ] `admin.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/admin`
- **Accès**: Admin uniquement
- **Tabs**:
  - Dashboard (stats)
  - Users management (list, edit, delete, ban)
  - Services management
  - Reports/Disputes
  - Settings

**Dépendance**: adminService, userService

---

## 🔐 PAGES AUTHENTIFICATION (Auth)

### 🔑 Login Page
- [ ] `login.component.ts`
- [ ] `login.component.html`
- [ ] `login.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/login`
- **Accès**: Public (redirect si déjà connecté)
- **Formulaire**:
  - Email input
  - Password input
  - "Remember me" checkbox
  - Login button
  - Forgot password link
  - Sign up link
- **Validation**:
  - Email required + format
  - Password required (min 8 chars)

**Dépendance**: authService.login()

---

### 📝 Register Page
- [ ] `register.component.ts`
- [ ] `register.component.html`
- [ ] `register.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/register`
- **Accès**: Public (redirect si déjà connecté)
- **Formulaire**:
  - First name
  - Last name
  - Email
  - Password
  - Password confirm
  - Role select (client / prestataire)
  - Phone (optional)
  - Terms checkbox
- **Validation**:
  - Tous les champs required
  - Email format
  - Password min 8 chars
  - Passwords match
  - Terms accepted

**Dépendance**: authService.register()

---

### 🔄 Reset Password
- [ ] `reset-password.component.ts`
- [ ] `reset-password.component.html`
- [ ] `reset-password.component.scss`
- **Status**: ❌ **À FAIRE**
- **Route**: `/reset-password/:token`
- **Accès**: Public
- **Formulaire**:
  - New password
  - Confirm password
  - Submit button
  - Back to login

**Dépendance**: authService.resetPassword()

---

## 🎨 SERVICES & LOGIQUE (Core)

### ✅ Services Fondamentaux
- [ ] `authService` - Authentication + JWT
- [ ] `userService` - User data CRUD
- [ ] `serviceService` - Service CRUD + search
- [ ] `reservationService` - Booking management
- [ ] `reviewService` - Reviews CRUD
- [ ] `messageService` - Messaging
- [ ] `dashboardService` - Dashboard metrics
- [ ] `categoryService` - Categories list

**Status**: À créer selon GUIDE_PRATIQUE.md

---

### 🔒 Guards & Interceptors
- [ ] `authGuard` - Vérifier si connecté
- [ ] `roleGuard` - Vérifier le rôle
- [ ] `adminGuard` - Vérifier si admin
- [ ] `jwtInterceptor` - Ajouter le JWT token
- [ ] `errorInterceptor` - Gestion des erreurs

**Status**: À créer selon architecture

---

## 📊 RÉCAPITULATIF

### Terminé ✅
- Navbar component
- Footer component
- Global styles.scss
- Design system complet
- Architecture setup
- Guards/Interceptors (template)
- Services (template)

### À Faire ❌
- 11+ Pages
- 8+ Services complètes
- 3 pages Auth
- Dashboard + Admin
- Messaging/Chat
- Tests unitaires
- Tests end-to-end

---

## 📈 PROGRESSION

```
Partagés (2/2)    ✅ ████████████ 100%
Auth (0/3)        ❌ ░░░░░░░░░░░░   0%
Pages (0/8)       ❌ ░░░░░░░░░░░░   0%
Services (0/8)    ❌ ░░░░░░░░░░░░   0%

Total: 2/21 (10%)
```

---

## 🎯 ORDRE DE PRIORITÉ

### Phase 1: Pages publiques (Semaine 1)
1. **Home page** - Première impression
2. **Explorer page** - Recherche services
3. **Service detail** - Détail service

### Phase 2: Auth (Semaine 1-2)
4. **Login page** - Connexion
5. **Register page** - Inscription
6. **Reset password** - Récup de mot de passe

### Phase 3: Pages utilisateur (Semaine 2-3)
7. **Profile page** - Profil user
8. **Reservations page** - Mes réservations
9. **Messaging** - Chat

### Phase 4: Pages prestataire (Semaine 3-4)
10. **Services management** - Mes services (CRUD)
11. **Service form** - Créer/éditer service
12. **Dashboard** - KPIs

### Phase 5: Admin + Polish (Semaine 4-5)
13. **Admin panel** - Gestion plateforme
14. **Tests unitaires**
15. **Performance optimization**
16. **Déploiement**

---

## 💡 CONSEILS DÉVELOPPEMENT

1. **Suivre le tutoriel** [`TUTORIEL_NOUVELLE_PAGE.md`](TUTORIEL_NOUVELLE_PAGE.md) pour chaque page
2. **Réutiliser les composants** (btn, card, badge)
3. **Utiliser les CSS variables** pour les couleurs
4. **Ajouter des commentaires** expliquant le code
5. **Tester sur mobile** (F12 → Ctrl+Shift+M)
6. **Vérifier la console** pour les erreurs (F12)
7. **Commiter régulièrement** le code

---

## 🚀 COMMANDES UTILES

```bash
# Générer un composant
ng g c pages/home

# Générer un service
ng g s core/services/auth

# Démarrer le serveur
npm start

# Lancer les tests
npm test

# Builder production
ng build --prod
```

---

## ✅ PRE-LANCEMENT CHECKLIST

- [ ] Toutes les pages créées
- [ ] Services connectés à l'API
- [ ] Guards fonctionnels
- [ ] Formulaires validés
- [ ] Erreurs gérées
- [ ] Responsive testé
- [ ] Performance optimisée
- [ ] Tests passent
- [ ] Pas d'erreurs console
- [ ] Déploiement fonctionnel

---

## 📝 NOTES

- Chaque composant doit être documenté avec des commentaires
- Toutes les couleurs doivent utiliser les CSS variables
- Respecter le design system VoisinPro
- Tester sur desktop + tablet + mobile

Bonne programmation! 🚀

