export interface Neighborhood {
  id: string;
  name: string;
}

export interface District {
  id: string;
  name: string;
  neighborhoods: Neighborhood[];
}

export interface Address {
  id: string;
  city: string;
  districts: District[];
}