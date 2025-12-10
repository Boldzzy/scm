import { GoogleGenAI, Type } from "@google/genai";
import { ChartConfig } from "../types";

// Initialize the client. API_KEY is expected to be in environment variables.
// The code assumes process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const PROMPT_SYSTEM_INSTRUCTION = `
You are an expert Data Scientist and Supply Chain Analyst. 
Your goal is to analyze the structure of a dataset (headers and sample rows) and suggest the most meaningful visualizations.

Rules:
1. Identify categorical columns (e.g., Region, Carrier, Product Category) and numerical columns (e.g., Cost, Quantity, Lead Time, Delay).
2. Suggest 4 to 6 distinct charts that provide supply chain insights (e.g., "Cost per Region", "Inventory Turnover", "Carrier Delay Analysis").
3. For 'xAxisKey', choose a categorical or temporal column.
4. For 'yAxisKey', choose a numerical column.
5. Choose an 'aggregation' method ('sum', 'average', 'count') appropriate for the Y-axis data. 
   - Use 'count' if the Y-axis is just counting occurrences of the X-axis category.
   - Use 'sum' for totals (e.g., Total Cost).
   - Use 'average' for rates (e.g., Average Lead Time).
6. Assign a suitable 'type' (bar, line, pie, area, scatter) for the visualization.
7. Return strictly valid JSON.
`;

export const generateDashboardConfig = async (headers: string[], sampleData: any[]): Promise<ChartConfig[]> => {
  const model = "gemini-2.5-flash";

  const prompt = `
    Here are the headers of the uploaded dataset: ${JSON.stringify(headers)}
    
    Here are the first 5 rows of data to understand the content format:
    ${JSON.stringify(sampleData)}
    
    Generate a dashboard configuration.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: PROMPT_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['bar', 'line', 'pie', 'area', 'scatter'] },
              xAxisKey: { type: Type.STRING },
              yAxisKey: { type: Type.STRING },
              aggregation: { type: Type.STRING, enum: ['sum', 'average', 'count', 'none'] },
              color: { type: Type.STRING, description: "A hex color code suitable for this chart" }
            },
            required: ["id", "title", "description", "type", "xAxisKey", "yAxisKey", "aggregation", "color"]
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No data returned from AI");
    }

    const configs = JSON.parse(jsonText) as ChartConfig[];
    return configs;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate dashboard configuration. Please try again.");
  }
};