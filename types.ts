export interface GeneratedImage {
  angle: string;
  url: string;
}

export type AppStep =
  | 'upload'
  | 'generating_plans'
  | 'review_plans'
  | 'generating_photos'
  | 'display_photos';

export interface Material {
  id: number;
  part: string;
  material: string;
}
