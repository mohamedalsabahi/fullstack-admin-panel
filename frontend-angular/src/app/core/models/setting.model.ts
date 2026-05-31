export interface Setting {
  id: string;
  key: string;
  value?: string;
  type: string;
  group: string;
  description: string;
  isPublic: boolean;
}
