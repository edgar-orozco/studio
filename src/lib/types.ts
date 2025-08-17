export interface TrackableObject {
  id: string; // UUID
  name: string;
  description: string;
  tags: string[];
  imageBase64: string; // base64 data URL
  createdAt: string;
}
