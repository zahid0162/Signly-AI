
export interface SignatureData {
  id: string;
  dataUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DocumentAnalysis {
  summary: string;
  suggestedAreas: { x: number; y: number; label: string }[];
  isLegalDoc: boolean;
}

export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  EDITING = 'EDITING',
  DOWNLOADING = 'DOWNLOADING'
}
