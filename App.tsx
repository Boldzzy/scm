import React, { useState, useCallback } from 'react';
import { Upload, FileSpreadsheet, BarChart3, RefreshCw, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { generateDashboardConfig } from './services/geminiService';
import { ChartConfig, RawDataRow } from './types';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [rawData, setRawData] = useState<RawDataRow[]>([]);
  const [charts, setCharts] = useState<ChartConfig[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileUpload = useCallback(async (file: File) => {
    setError(null);
    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<RawDataRow>(sheet);

        if (jsonData.length === 0) {
          setError("The file appears to be empty.");
          return;
        }

        setRawData(jsonData);
        await analyzeData(jsonData);
      } catch (err) {
        console.error(err);
        setError("Failed to parse the file. Please ensure it is a valid Excel or CSV file.");
      }
    };
    reader.readAsBinaryString(file);
  }, []);

  const analyzeData = async (data: RawDataRow[]) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      // Send headers and a sample of rows to Gemini to save tokens
      const headers = Object.keys(data[0]);
      const sample = data.slice(0, 5);
      
      const suggestedConfigs = await generateDashboardConfig(headers, sample);
      setCharts(suggestedConfigs);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate insights from AI.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setRawData([]);
    setCharts([]);
    setFileName(null);
    setError(null);
  };

  const handleUpdateChart = (index: number, newConfig: ChartConfig) => {
    setCharts(prev => {
      const next = [...prev];
      next[index] = newConfig;
      return next;
    });
  };

  const handleAddChart = () => {
    if (rawData.length === 0) return;
    const headers = Object.keys(rawData[0]);
    const newChart: ChartConfig = {
      id: `new-${Date.now()}`,
      title: 'New Analysis',
      description: 'Select data to visualize',
      type: 'bar',
      xAxisKey: headers[0],
      yAxisKey: headers.length > 1 ? headers[1] : headers[0],
      aggregation: 'count',
      color: '#0ea5e9'
    };
    setCharts(prev => [...prev, newChart]);
  };

  const handleDeleteChart = (index: number) => {
    setCharts(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand-600 p-2 rounded-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">SupplyChainViz AI</h1>
              <p className="text-xs text-slate-500 font-medium">Data to Dashboard in Seconds</p>
            </div>
          </div>
          {rawData.length > 0 && (
            <button 
              onClick={handleReset}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-red-600 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Start Over
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow bg-slate-50 p-4 sm:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-red-700 animate-fade-in">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold">Error Analysis Failed</h3>
                <p className="text-sm opacity-90">{error}</p>
              </div>
            </div>
          )}

          {/* Empty State / Upload */}
          {rawData.length === 0 ? (
            <div className="max-w-xl mx-auto mt-20">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Visualize your Supply Chain Data</h2>
                <p className="text-slate-600 text-lg">
                  Upload your shipment logs, inventory reports, or cost sheets. 
                  <br />Our AI will automatically detect trends and generate a dashboard.
                </p>
              </div>
              <FileUpload onFileSelect={handleFileUpload} />
              
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
                <div className="p-4 bg-white rounded-lg shadow-sm border border-slate-100">
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    1
                  </div>
                  <h3 className="font-semibold text-slate-900">Upload Data</h3>
                  <p className="text-sm text-slate-500">Excel or CSV files accepted</p>
                </div>
                <div className="p-4 bg-white rounded-lg shadow-sm border border-slate-100">
                  <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    2
                  </div>
                  <h3 className="font-semibold text-slate-900">AI Analysis</h3>
                  <p className="text-sm text-slate-500">Gemini identifies key metrics</p>
                </div>
                <div className="p-4 bg-white rounded-lg shadow-sm border border-slate-100">
                  <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    3
                  </div>
                  <h3 className="font-semibold text-slate-900">Instant Dashboard</h3>
                  <p className="text-sm text-slate-500">Interactive charts generated</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Dashboard Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                    <FileSpreadsheet className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{fileName}</h2>
                    <p className="text-sm text-slate-500">{rawData.length.toLocaleString()} rows analyzed</p>
                  </div>
                </div>
                {isAnalyzing && (
                  <div className="flex items-center gap-2 text-brand-600 bg-brand-50 px-4 py-2 rounded-full text-sm font-medium animate-pulse">
                    <div className="w-2 h-2 bg-brand-600 rounded-full animate-bounce" />
                    Gemini is thinking...
                  </div>
                )}
              </div>

              {/* Charts Grid */}
              {!isAnalyzing && (
                <Dashboard 
                  charts={charts} 
                  rawData={rawData} 
                  onUpdateChart={handleUpdateChart}
                  onAddChart={handleAddChart}
                  onDeleteChart={handleDeleteChart}
                />
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;