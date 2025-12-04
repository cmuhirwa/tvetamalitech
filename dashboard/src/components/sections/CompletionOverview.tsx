import React from 'react';
import { ChartCard } from '@/components/common';
import { PieChart, BarChart } from '@/components/charts';
import type { Totals, DistrictRow } from '@/types';

interface CompletionOverviewProps {
  totals: Totals;
  districts: DistrictRow[];
}

export const CompletionOverview: React.FC<CompletionOverviewProps> = ({
  totals,
  districts,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ChartCard
        title="Course Completion Rate"
        description="Overall trainee certification status"
      >
        <PieChart data={totals} />
      </ChartCard>

      <ChartCard
        title="Certified by District"
        description="Top performing districts"
      >
        <BarChart data={districts} height={400} />
      </ChartCard>
    </div>
  );
};