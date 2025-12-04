import React from 'react';
import type { DistrictRow } from '@/types';

interface DistrictFilterProps {
  districts: DistrictRow[];
  value: string | null;
  onChange: (value: string | null) => void;
}

export const DistrictFilter: React.FC<DistrictFilterProps> = ({
  districts,
  value,
  onChange,
}) => {
  return (
    <select
      value={value || ''}
      onChange={(e) => onChange(e.target.value || null)}
      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
    >
      <option value="">All Districts</option>
      {districts.map(district => (
        <option key={district.districtCode} value={district.districtCode}>
          {district.districtName}
        </option>
      ))}
    </select>
  );
};