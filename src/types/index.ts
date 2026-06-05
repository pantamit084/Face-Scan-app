export interface User {
  id: string;
  name: string;
  face_descriptor: number[];
  created_at: string;
}

export interface Attendance {
  id: string;
  user_id: string;
  name: string;
  time: string;
  date: string;
  latitude: number | null;
  longitude: number | null;
  map_link: string | null;
  created_at: string;
}

export interface Config {
  id: number;
  target_lat: number;
  target_lng: number;
  allowed_radius: number;
  strictness: number;
}
