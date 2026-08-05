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

export interface GridConfig {
  maxColumns: number;
  rows: number;
  rowCells: number[]; // 各行のセル数
  itemWidth: number;
  itemHeight: number;
}

// Utility functions
export const calculateGridConfig = (itemCount: number): GridConfig => {
  if (itemCount === 0) {
    return {
      maxColumns: 1,
      rows: 1,
      rowCells: [0],
      itemWidth: 1200,
      itemHeight: 675,
    };
  }

  const canvasWidth = 1200;
  const canvasHeight = 675;
  const canvasAspectRatio = canvasWidth / canvasHeight; // 1.778 (16:9)

  let bestConfig = {
    rows: 1,
    maxColumns: itemCount,
    rowCells: [itemCount],
    score: Infinity,
  };

  // Try different row configurations
  // Prioritize: better aspect ratio match (16:9), then fewer total cells (larger images)
  for (let rows = 1; rows <= itemCount; rows++) {
    const baseCells = Math.floor(itemCount / rows);
    const extraCells = itemCount % rows;

    // Build rowCells array: first extraCells rows get baseCells+1, rest get baseCells
    const rowCells: number[] = [];
    for (let i = 0; i < rows; i++) {
      rowCells.push(i < extraCells ? baseCells + 1 : baseCells);
    }

    const maxColumns = Math.max(...rowCells);
    const totalCells = maxColumns * rows;

    // Calculate layout score
    const gridAspectRatio = maxColumns / rows;
    const aspectDiff = Math.abs(gridAspectRatio - canvasAspectRatio);

    // Score: prioritize better aspect ratio match (16:9), then fewer cells
    // Aspect ratio is more important for visual appeal
    const score = aspectDiff * 100 + totalCells;

    if (score < bestConfig.score) {
      bestConfig = {
        rows,
        maxColumns,
        rowCells,
        score,
      };
    }
  }

  return {
    maxColumns: bestConfig.maxColumns,
    rows: bestConfig.rows,
    rowCells: bestConfig.rowCells,
    itemWidth: canvasWidth / bestConfig.maxColumns,
    itemHeight: canvasHeight / bestConfig.rows,
  };
};

