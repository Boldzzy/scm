export type ChartType = 'bar' | 'line' | 'pie' | 'area' | 'scatter';

export type AggregationMethod = 'sum' | 'average' | 'count' | 'none';

export interface ChartConfig {
  id: string;
  title: string;
  description: string;
  type: ChartType;
  xAxisKey: string;
  yAxisKey: string;
  aggregation: AggregationMethod;
  color: string;
}

export interface RawDataRow {
  [key: string]: string | number | boolean | null;
}

export interface ProcessedChartData {
  name: string;
  value: number;
  [key: string]: any;
}