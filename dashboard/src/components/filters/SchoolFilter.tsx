import React from 'react';

interface SchoolFilterProps {
  schools: string[];
  value: string | null;
  onChange: (value: string | null) => void;
}

export const SchoolFilter: React.FC<SchoolFilterProps> = ({
  schools,
  value,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">
        Schools ({schools.length}):
      </label>
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value || null)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
      >
        <option value="">All</option>
        {schools.map(school => (
          <option key={school} value={school}>
            {school}
          </option>
        ))}
      </select>
    </div>
  );
};