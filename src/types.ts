export interface Unit {
  id: string;
  number: string;
  status: 'Available' | 'In Route' | 'In Pantano' | 'Maintenance' | 'Loading';
  lastDriverId?: string;
  lastRouteId?: string;
  currentMovementId?: string;
  jvPending: number;
  jnPending: number;
  updatedAt: string;
}

export interface Driver {
  id: string;
  name: string;
  isActive: boolean;
}

export interface Route {
  id: string;
  name: string;
  description?: string;
}

export interface Movement {
  id: string;
  unitId: string;
  driverId: string;
  routeId: string;
  jvOut: number;
  jnOut: number;
  folio: string;
  exitTime: string;
  jvIn?: number;
  jnIn?: number;
  entryTime?: string;
  status: 'Active' | 'Completed' | 'Pantano' | 'Loading';
  notes?: string;
}
