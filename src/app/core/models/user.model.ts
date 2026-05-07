export interface User {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  password?: string;
  telephone?: string;
  quartier?: string;
  bio?: string;
  role: 'client' | 'prestataire' | 'admin';
  avatar?: string;
  createdAt?: Date;
}