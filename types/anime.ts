// API Response types
export interface Suggestion {
  keyword: string;
  keyword_hl: string;
  meta: string;
  weight: number;
}

export interface SuggestResponse {
  history: string[];
  suggestions: Suggestion[];
}

export interface WorkInfo {
  workTitle: string;
  link: string;
  mainKeyVisualPath: string;
  mainKeyVisualAlt: string;
  workIcons: string[];
  myListCount: number;
  favoriteCount: number;
  workTypeList: string[];
  vodType: string;
  ageLimitType: string;
}

export interface Work {
  workId: string;
  workInfo: WorkInfo;
  seriesInfo: null;
}

export interface SearchResponse {
  resultCd: string;
  version: string;
  selfLink: string;
  data: {
    maxCount: number;
    count: number;
    workList: Work[];
  };
}

// Canvas Canvas types
export interface CanvasItem {
  id: string;
  workId: string;
  title: string;
  imageUrl: string;
}
