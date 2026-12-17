import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export const AnalyticsFilterBar = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [preset, setPreset] = useState('30d');
  
  useEffect(() => {
    // Only set default if nothing exists
    if (!searchParams.has('startDate') && !searchParams.has('endDate')) {
      handlePresetChange('30d');
    } else if (searchParams.has('preset')) {
      setPreset(searchParams.get('preset') || '30d');
    }
  }, []);

  const handlePresetChange = (value: string) => {
    setPreset(value);
    const end = new Date();
    let start = new Date();

    switch(value) {
      case 'today':
        start.setHours(0,0,0,0);
        break;
      case 'yesterday':
        start.setDate(end.getDate() - 1);
        start.setHours(0,0,0,0);
        end.setDate(end.getDate() - 1);
        end.setHours(23,59,59,999);
        break;
      case '7d':
        start.setDate(end.getDate() - 7);
        break;
      case '30d':
        start.setDate(end.getDate() - 30);
        break;
      case 'thisMonth':
        start = new Date(end.getFullYear(), end.getMonth(), 1);
        break;
      case 'thisYear':
        start = new Date(end.getFullYear(), 0, 1);
        break;
      case 'all':
        start = new Date('2020-01-01'); // arbitrary far past
        break;
    }

    setSearchParams({
      preset: value,
      startDate: start.toISOString(),
      endDate: end.toISOString()
    });
  };

  return (
    <div className="bg-[#24303F] border border-[#313D4A] rounded-lg p-4 mb-6 flex flex-wrap gap-4 items-center">
      <div className="flex items-center gap-2">
        <label className="text-sm text-gray-400">Date Range:</label>
        <select 
          value={preset} 
          onChange={(e) => handlePresetChange(e.target.value)}
          className="bg-[#313D4A] border-none rounded text-white text-sm px-3 py-1.5 focus:ring-1 focus:ring-blue-500 outline-none"
        >
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="thisMonth">This Month</option>
          <option value="thisYear">This Year</option>
          <option value="all">All Time</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      {preset === 'custom' && (
        <div className="flex items-center gap-2">
          <input 
            type="date" 
            className="bg-[#313D4A] border-none rounded text-white text-sm px-3 py-1.5 outline-none focus:ring-1 focus:ring-blue-500"
            value={searchParams.get('startDate')?.split('T')[0] || ''}
            onChange={(e) => {
              const currentParams = Object.fromEntries(searchParams);
              setSearchParams({ ...currentParams, startDate: new Date(e.target.value).toISOString() });
            }}
          />
          <span className="text-gray-400">to</span>
          <input 
            type="date" 
            className="bg-[#313D4A] border-none rounded text-white text-sm px-3 py-1.5 outline-none focus:ring-1 focus:ring-blue-500"
            value={searchParams.get('endDate')?.split('T')[0] || ''}
            onChange={(e) => {
              const currentParams = Object.fromEntries(searchParams);
              setSearchParams({ ...currentParams, endDate: new Date(e.target.value).toISOString() });
            }}
          />
        </div>
      )}
    </div>
  );
};
