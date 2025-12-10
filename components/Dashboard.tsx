import React from 'react';
import { Plus } from 'lucide-react';
import { ChartConfig, RawDataRow } from '../types';
import ChartCard from './ChartCard';

interface DashboardProps {
  charts: ChartConfig[];
  rawData: RawDataRow[];
  onUpdateChart: (index: number, config: ChartConfig) => void;
  onDeleteChart: (index: number) => void;
  onAddChart: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  charts, 
  rawData, 
  onUpdateChart, 
  onDeleteChart, 
  onAddChart 
}) => {
  // Extract all available keys from the first row of data
  const keys = rawData.length > 0 ? Object.keys(rawData[0]) : [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
      {charts.map((chart, index) => (
        <ChartCard 
          key={chart.id || index} 
          config={chart} 
          rawData={rawData} 
          index={index}
          allKeys={keys}
          onUpdate={(newConfig) => onUpdateChart(index, newConfig)}
          onDelete={() => onDeleteChart(index)}
        />
      ))}

      {/* Add New Chart Button */}
      <button 
        onClick={onAddChart}
        className="min-h-[400px] border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:border-brand-500 hover:text-brand-600 hover:bg-brand-50 transition-all group animate-fade-in"
      >
        <div className="p-4 bg-slate-100 rounded-full mb-3 group-hover:bg-brand-200 group-hover:text-brand-700 transition-colors">
          <Plus className="w-8 h-8" />
        </div>
        <span className="font-semibold">Add New Chart</span>
        <span className="text-xs text-slate-400 mt-1">Customize your own metric</span>
      </button>
    </div>
  );
};

export default Dashboard;