import React from 'react';
import { cn } from '@/lib/utils';

interface ShimmerLoaderProps {
  variant?: 'card' | 'chart' | 'table' | 'full';
  className?: string;
}

export const ShimmerLoader: React.FC<ShimmerLoaderProps> = ({
  variant = 'full',
  className,
}) => {
  const shimmerClass = 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]';
  
  if (variant === 'card') {
    return (
      <div className={cn('bg-white rounded-lg shadow p-6', className)}>
        <div className={cn('h-4 rounded w-1/3 mb-4', shimmerClass)} />
        <div className={cn('h-8 rounded w-1/2', shimmerClass)} />
      </div>
    );
  }

  if (variant === 'chart') {
    return (
      <div className={cn('bg-white rounded-lg shadow p-6', className)}>
        <div className={cn('h-6 rounded w-1/3 mb-6', shimmerClass)} />
        <div className="space-y-3">
          <div className={cn('h-32 rounded', shimmerClass)} />
          <div className="flex gap-2">
            <div className={cn('h-4 rounded flex-1', shimmerClass)} />
            <div className={cn('h-4 rounded flex-1', shimmerClass)} />
            <div className={cn('h-4 rounded flex-1', shimmerClass)} />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={cn('bg-white rounded-lg shadow p-6', className)}>
        <div className={cn('h-6 rounded w-1/4 mb-6', shimmerClass)} />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className={cn('h-4 rounded flex-1', shimmerClass)} />
              <div className={cn('h-4 rounded flex-1', shimmerClass)} />
              <div className={cn('h-4 rounded flex-1', shimmerClass)} />
              <div className={cn('h-4 rounded w-20', shimmerClass)} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Full dashboard shimmer
  return (
    <div className={cn('space-y-8', className)}>
      {/* Filters shimmer */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={cn('h-10 rounded', shimmerClass)} />
          <div className={cn('h-10 rounded', shimmerClass)} />
          <div className={cn('h-10 rounded', shimmerClass)} />
        </div>
      </div>

      {/* Summary cards shimmer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6">
            <div className={cn('h-4 rounded w-2/3 mb-4', shimmerClass)} />
            <div className={cn('h-8 rounded w-1/2', shimmerClass)} />
          </div>
        ))}
      </div>

      {/* Charts shimmer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6">
            <div className={cn('h-6 rounded w-1/3 mb-6', shimmerClass)} />
            <div className={cn('h-64 rounded', shimmerClass)} />
          </div>
        ))}
      </div>

      {/* Table shimmer */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className={cn('h-6 rounded w-1/4 mb-6', shimmerClass)} />
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className={cn('h-4 rounded flex-1', shimmerClass)} />
              <div className={cn('h-4 rounded flex-1', shimmerClass)} />
              <div className={cn('h-4 rounded flex-1', shimmerClass)} />
              <div className={cn('h-4 rounded w-24', shimmerClass)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Individual course view shimmer
export const IndividualCourseShimmer: React.FC<{ className?: string }> = ({ className }) => {
  const shimmerClass = 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]';
  
  return (
    <div className={cn('space-y-6', className)}>
      {/* Filter Section shimmer */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i}>
              <div className={cn('h-4 rounded w-1/3 mb-2', shimmerClass)} />
              <div className={cn('h-10 rounded', shimmerClass)} />
            </div>
          ))}
        </div>
      </div>

      {/* Summary Cards shimmer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6">
            <div className={cn('h-4 rounded w-2/3 mb-4', shimmerClass)} />
            <div className={cn('h-8 rounded w-1/2', shimmerClass)} />
          </div>
        ))}
      </div>

      {/* Distribution Charts shimmer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6">
            <div className={cn('h-6 rounded w-1/2 mb-6', shimmerClass)} />
            <div className={cn('h-64 rounded', shimmerClass)} />
          </div>
        ))}
      </div>

      {/* Trainee Data Table shimmer */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className={cn('h-6 rounded w-1/3 mb-6', shimmerClass)} />
        <div className="space-y-3">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className={cn('h-4 rounded w-12', shimmerClass)} />
              <div className={cn('h-4 rounded flex-1', shimmerClass)} />
              <div className={cn('h-4 rounded flex-1', shimmerClass)} />
              <div className={cn('h-4 rounded w-24', shimmerClass)} />
              <div className={cn('h-4 rounded w-24', shimmerClass)} />
              <div className={cn('h-4 rounded w-20', shimmerClass)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};