import React from 'react';

type StepStatus = 'not-started' | 'in-progress' | 'completed' | 'needs-review' | 'failed';

interface StepCardProps {
  number: number;
  title: string;
  description: string;
  status: StepStatus;
  statusText: string;
  canRun: boolean;
  onRun: () => void;
}

const StepCard: React.FC<StepCardProps> = ({
  number,
  title,
  description,
  status,
  statusText,
  canRun,
  onRun,
}) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'not-started':
        return <div className="status-dot not-started" />;
      case 'in-progress':
        return (
          <div className="status-dot in-progress">
            <svg className="w-3 h-3 animate-spin text-jazz-amber" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
        );
      case 'completed':
        return (
          <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'needs-review':
        return (
          <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        );
      case 'failed':
        return (
          <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
    }
  };

  return (
    <div className={`step-card ${status}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Step number */}
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-midnight-800 text-gray-400 font-mono text-sm">
            {number}
          </div>

          {/* Step info */}
          <div>
            <h3 className="font-semibold text-gray-100 tracking-wide">{title}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{description}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Status */}
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className={`text-sm ${
              status === 'completed' ? 'text-emerald-400' :
              status === 'in-progress' ? 'text-jazz-amber' :
              status === 'needs-review' ? 'text-yellow-400' :
              status === 'failed' ? 'text-red-400' :
              'text-gray-500'
            }`}>
              {statusText}
            </span>
          </div>

          {/* Run button */}
          <button
            onClick={onRun}
            disabled={!canRun || status === 'in-progress' || status === 'completed'}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm
                       transition-all duration-200
                       ${canRun && status !== 'in-progress' && status !== 'completed'
                         ? 'bg-midnight-800 border border-midnight-700 text-gray-300 hover:bg-midnight-700 hover:text-white'
                         : 'bg-midnight-900 border border-midnight-800 text-gray-600 cursor-not-allowed'
                       }`}
          >
            <span className="text-jazz-amber">▶</span>
            <span>RUN</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StepCard;

