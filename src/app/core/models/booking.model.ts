import { User } from './user.model';

export interface Booking {
  id: number;
  clientId: number;
  serviceId: number;
  date: Date | string;
  time: string;
  nbPersonnes: number;
  total: number;
  status: 'En attente' | 'Confirmé' | 'Terminé' | 'Annulé';
  hasReviewed: boolean;
  client?: User;
  service?: {
    id: number;
    titre: string;
    image: string;
    categorie: string;
    prix: number;
    ville?: string;
    prestataireId?: number;
  };
}