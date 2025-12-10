import { RawDataRow, ProcessedChartData, AggregationMethod } from "../types";

export const aggregateData = (
  data: RawDataRow[],
  xKey: string,
  yKey: string,
  method: AggregationMethod
): ProcessedChartData[] => {
  const map = new Map<string, { sum: number; count: number }>();

  data.forEach((row) => {
    const xValueRaw = row[xKey];
    // Skip if x key is missing
    if (xValueRaw === undefined || xValueRaw === null) return;

    const xValue = String(xValueRaw);
    
    let yValue = 0;
    if (method !== 'count') {
      const parsed = parseFloat(String(row[yKey]));
      yValue = isNaN(parsed) ? 0 : parsed;
    }

    if (!map.has(xValue)) {
      map.set(xValue, { sum: 0, count: 0 });
    }

    const current = map.get(xValue)!;
    current.sum += yValue;
    current.count += 1;
  });

  const result: ProcessedChartData[] = [];

  map.forEach((value, key) => {
    let finalValue = 0;
    if (method === 'sum') {
      finalValue = value.sum;
    } else if (method === 'average') {
      finalValue = value.count > 0 ? value.sum / value.count : 0;
    } else if (method === 'count') {
      finalValue = value.count;
    }

    // Round to 2 decimal places for cleaner charts
    finalValue = Math.round(finalValue * 100) / 100;

    result.push({
      name: key,
      value: finalValue,
      originalKey: xKey
    });
  });

  // Sort by value descending for better visualization, limit to top 20 for performance/readability
  return result.sort((a, b) => b.value - a.value).slice(0, 20);
};