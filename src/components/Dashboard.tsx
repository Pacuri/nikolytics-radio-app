import React, { useState } from 'react';
import StepCard from './StepCard';
import Header from './Header';

type View = 'dashboard' | 'settings';

interface DashboardProps {
  onNavigate: (view: View) => void;
}

type StepStatus = 'not-started' | 'in-progress' | 'completed' | 'needs-review' | 'failed';

interface Step {
  id: string;
  number: number;
  title: string;
  description: string;
  status: StepStatus;
  dependencies: string[];
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [volumeNumber, setVolumeNumber] = useState(8);
  const [theme, setTheme] = useState('default');
  const [steps, setSteps] = useState<Step[]>([
    {
      id: 'stack',
      number: 1,
      title: 'GENERATE STACK',
      description: 'Create 30-drop episode script using Claude API',
      status: 'not-started',
      dependencies: [],
    },
    {
      id: 'voices',
      number: 2,
      title: 'GENERATE VOICES',
      description: 'Convert scripts to audio using ElevenLabs',
      status: 'not-started',
      dependencies: ['stack'],
    },
    {
      id: 'project',
      number: 3,
      title: 'BUILD REAPER PROJECT',
      description: 'Arrange voice + music into Reaper .RPP file',
      status: 'not-started',
      dependencies: ['voices'],
    },
    {
      id: 'metadata',
      number: 4,
      title: 'GENERATE METADATA',
      description: 'Create YouTube title, description, and tags',
      status: 'not-started',
      dependencies: ['project'],
    },
  ]);

  const handleRunStep = async (stepId: string) => {
    // Update step to in-progress
    setSteps(prev => prev.map(s => 
      s.id === stepId ? { ...s, status: 'in-progress' as StepStatus } : s
    ));

    // Simulate step completion (will be replaced with actual API calls)
    setTimeout(() => {
      setSteps(prev => prev.map(s => 
        s.id === stepId ? { ...s, status: 'completed' as StepStatus } : s
      ));
    }, 2000);
  };

  const handleRunAll = async () => {
    // Run all steps sequentially
    for (const step of steps) {
      if (step.status !== 'completed') {
        await handleRunStep(step.id);
        await new Promise(resolve => setTimeout(resolve, 2500));
      }
    }
  };

  const canRunStep = (step: Step): boolean => {
    if (step.dependencies.length === 0) return true;
    return step.dependencies.every(depId => {
      const dep = steps.find(s => s.id === depId);
      return dep?.status === 'completed';
    });
  };

  const getStatusText = (step: Step): string => {
    switch (step.status) {
      case 'not-started':
        if (!canRunStep(step)) {
          const missing = step.dependencies.find(depId => {
            const dep = steps.find(s => s.id === depId);
            return dep?.status !== 'completed';
          });
          return `Waiting for ${missing}`;
        }
        return 'Ready to run';
      case 'in-progress':
        return 'Processing...';
      case 'completed':
        return 'Complete';
      case 'needs-review':
        return 'Needs manual review';
      case 'failed':
        return 'Failed - click to retry';
      default:
        return 'Unknown';
    }
  };

  const today = new Date().toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric' 
  });

  return (
    <div className="min-h-screen p-6">
      <Header onNavigate={onNavigate} />

      {/* Episode Configuration */}
      <div className="max-w-4xl mx-auto mt-6">
        <div className="card mb-8">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <label className="text-gray-400 text-sm font-medium">Episode:</label>
              <div className="flex items-center gap-2">
                <span className="text-gray-300">Vol.</span>
                <input
                  type="number"
                  value={volumeNumber}
                  onChange={(e) => setVolumeNumber(parseInt(e.target.value) || 1)}
                  className="input w-20 text-center"
                  min="1"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-gray-400 text-sm font-medium">Theme:</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="input w-40"
              >
                <option value="default">Default</option>
                <option value="special">Special</option>
                <option value="holiday">Holiday</option>
                <option value="anniversary">Anniversary</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-gray-400 text-sm font-medium">Date:</label>
              <span className="text-gray-300">{today}</span>
            </div>
          </div>
        </div>

        {/* Pipeline Steps */}
        <div className="space-y-4 mb-8">
          {steps.map((step) => (
            <StepCard
              key={step.id}
              number={step.number}
              title={step.title}
              description={step.description}
              status={step.status}
              statusText={getStatusText(step)}
              canRun={canRunStep(step)}
              onRun={() => handleRunStep(step.id)}
            />
          ))}
        </div>

        {/* Action Bar */}
        <div className="card flex items-center justify-between">
          <button
            onClick={handleRunAll}
            className="btn-primary flex items-center gap-2 px-6 py-3"
          >
            <span className="text-lg">▶▶</span>
            <span>RUN ALL</span>
          </button>

          <button className="btn-secondary flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            <span>Open Folder</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

