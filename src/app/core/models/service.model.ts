import { User } from './user.model';

export interface Service {
  id?: number;
  titre: string;
  description: string;
  categorie: string;
  prix: number;
  unite: 'heure' | 'forfait';
  ville: string;
  quartier?: string;
  lat?: number;             // Latitude pour la map
  lng?: number;             // Longitude pour la map
  image?: string;           // Image représentative du service
  prestataire: User;        // relation avec User (prestataire)
  prestataireId?: number;
  photos?: string[];
  noteMoyenne?: number;
  nbAvis?: number;
  disponibilite?: 'maintenant' | 'semaine' | 'weekend';
  actif?: boolean;
}