import React, { useMemo, useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { ChartConfig, RawDataRow, ChartType, AggregationMethod } from '../types';
import { aggregateData } from '../services/dataService';
import { Download, Edit2, Trash2, X, Check, Settings2 } from 'lucide-react';

interface ChartCardProps {
  config: ChartConfig;
  rawData: RawDataRow[];
  index: number;
  allKeys: string[];
  onUpdate: (config: ChartConfig) => void;
  onDelete: () => void;
}

const COLORS = ['#0ea5e9', '#22c55e', '#eab308', '#f97316', '#ef4444', '#8b5cf6', '#ec4899'];

const ChartCard: React.FC<ChartCardProps> = ({ 
  config, 
  rawData, 
  index, 
  allKeys,
  onUpdate,
  onDelete 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editConfig, setEditConfig] = useState<ChartConfig>(config);

  // Initialize edit config when opening edit mode
  useEffect(() => {
    if (isEditing) {
      setEditConfig({ ...config });
    }
  }, [isEditing, config]);

  const processedData = useMemo(() => {
    return aggregateData(rawData, config.xAxisKey, config.yAxisKey, config.aggregation);
  }, [rawData, config]);

  const handleSave = () => {
    onUpdate(editConfig);
    setIsEditing(false);
  };

  const renderChart = () => {
    const commonProps = {
      data: processedData,
      margin: { top: 10, right: 30, left: 0, bottom: 0 },
    };

    switch (config.type) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
            <Tooltip 
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="value" fill={config.color || COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} />
          </BarChart>
        );
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}/>
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={config.color || COLORS[index % COLORS.length]} 
              strokeWidth={3} 
              dot={{ fill: '#fff', strokeWidth: 2 }} 
            />
          </LineChart>
        );
      case 'area':
          return (
            <AreaChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}/>
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke={config.color || COLORS[index % COLORS.length]} 
                fill={config.color || COLORS[index % COLORS.length]} 
                fillOpacity={0.2}
              />
            </AreaChart>
          );
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={processedData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {processedData.map((entry, i) => (
                <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        );
      default:
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#8884d8" />
          </BarChart>
        );
    }
  };

  if (isEditing) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-brand-200 p-6 flex flex-col h-[400px] relative animate-fade-in z-10">
        <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-brand-700 font-semibold">
            <Settings2 className="w-5 h-5" />
            <h3>Edit Chart</h3>
          </div>
          <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-grow space-y-4 overflow-y-auto pr-2 custom-scrollbar">
          {/* Title Input */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Chart Title</label>
            <input 
              type="text" 
              value={editConfig.title} 
              onChange={(e) => setEditConfig({...editConfig, title: e.target.value})}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             {/* Chart Type */}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Type</label>
              <select 
                value={editConfig.type} 
                onChange={(e) => setEditConfig({...editConfig, type: e.target.value as ChartType})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
              >
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="area">Area Chart</option>
                <option value="pie">Pie Chart</option>
              </select>
            </div>

            {/* Aggregation */}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Aggregation</label>
              <select 
                value={editConfig.aggregation} 
                onChange={(e) => setEditConfig({...editConfig, aggregation: e.target.value as AggregationMethod})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
              >
                <option value="sum">Sum</option>
                <option value="average">Average</option>
                <option value="count">Count</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* X Axis */}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">X Axis (Category)</label>
              <select 
                value={editConfig.xAxisKey} 
                onChange={(e) => setEditConfig({...editConfig, xAxisKey: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
              >
                {allKeys.map(key => (
                  <option key={key} value={key}>{key}</option>
                ))}
              </select>
            </div>

            {/* Y Axis */}
            <div className={editConfig.aggregation === 'count' ? 'opacity-50 pointer-events-none' : ''}>
              <label className="block text-xs font-medium text-slate-500 mb-1">Y Axis (Value)</label>
              <select 
                value={editConfig.yAxisKey} 
                onChange={(e) => setEditConfig({...editConfig, yAxisKey: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
              >
                {allKeys.map(key => (
                  <option key={key} value={key}>{key}</option>
                ))}
              </select>
            </div>
          </div>

           {/* Color Picker */}
           <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Chart Color</label>
            <div className="flex items-center gap-3">
              <input 
                type="color" 
                value={editConfig.color} 
                onChange={(e) => setEditConfig({...editConfig, color: e.target.value})}
                className="h-9 w-16 p-1 border border-slate-200 rounded-lg cursor-pointer"
              />
              <span className="text-xs text-slate-400">{editConfig.color}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between">
            <button 
              onClick={onDelete}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
            <div className="flex gap-2">
              <button 
                onClick={() => setIsEditing(false)}
                className="px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors shadow-sm"
              >
                <Check className="w-4 h-4" />
                Save Changes
              </button>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col h-[400px] transition-all hover:shadow-md group">
      <div className="flex justify-between items-start mb-4">
        <div className="min-w-0 pr-4">
          <h3 className="text-lg font-bold text-slate-800 leading-tight truncate" title={config.title}>{config.title}</h3>
          <p className="text-xs text-slate-500 mt-1 truncate">{config.description}</p>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
            onClick={() => setIsEditing(true)}
            className="bg-slate-50 p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors" 
            title="Edit Chart"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button 
            className="bg-slate-50 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer transition-colors" 
            title="Export Chart Data"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="flex-grow w-full h-full min-h-0 relative">
        {processedData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm">
            Insufficient data for this metric
          </div>
        )}
      </div>
      
      <div className="mt-4 flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 pt-3">
        <span className="truncate max-w-[40%]">X: {config.xAxisKey}</span>
        <span className="truncate max-w-[50%]">Y: {config.aggregation}({config.aggregation === 'count' ? 'Count' : config.yAxisKey})</span>
      </div>
    </div>
  );
};

export default ChartCard;