export interface Review {
  id?: number;
  author?: string;
  avatar?: string;
  rating: number;
  date: string;
  comment: string;
  service?: string;
  prestataireId: number;
  clientId: number;
  serviceId?: number;
  clientName?: string;
  serviceName?: string;
}