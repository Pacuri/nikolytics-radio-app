import React, { useState } from 'react';

type View = 'dashboard' | 'settings';

interface SettingsProps {
  onNavigate: (view: View) => void;
}

interface SettingsState {
  apiKeys: {
    anthropic: string;
    elevenlabs: string;
    gemini: string;
  };
  voice: {
    voiceId: string;
    stability: number;
    similarity: number;
    style: number;
  };
  paths: {
    musicLibrary: string;
    episodes: string;
    jinglesIntro: string;
    jinglesOutro: string;
  };
  options: {
    enableGeminiQC: boolean;
    autoAdvanceSteps: boolean;
    skipCompletedSteps: boolean;
  };
}

const Settings: React.FC<SettingsProps> = ({ onNavigate }) => {
  const [settings, setSettings] = useState<SettingsState>({
    apiKeys: {
      anthropic: '',
      elevenlabs: '',
      gemini: '',
    },
    voice: {
      voiceId: '',
      stability: 0.5,
      similarity: 0.75,
      style: 0.4,
    },
    paths: {
      musicLibrary: '',
      episodes: '',
      jinglesIntro: '',
      jinglesOutro: '',
    },
    options: {
      enableGeminiQC: false,
      autoAdvanceSteps: true,
      skipCompletedSteps: false,
    },
  });

  const [showKeys, setShowKeys] = useState({
    anthropic: false,
    elevenlabs: false,
    gemini: false,
  });

  const handleSave = () => {
    // TODO: Save to electron-store
    console.log('Saving settings:', settings);
    onNavigate('dashboard');
  };

  const handleTestApi = async (api: 'anthropic' | 'elevenlabs' | 'gemini') => {
    console.log(`Testing ${api} API...`);
    // TODO: Implement API testing
  };

  const handleBrowse = async (path: 'musicLibrary' | 'episodes' | 'jinglesIntro' | 'jinglesOutro') => {
    console.log(`Browsing for ${path}...`);
    // TODO: Implement file dialog via IPC
  };

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <header className="max-w-4xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate('dashboard')}
              className="p-2 rounded-lg bg-midnight-900 border border-midnight-800 
                         hover:bg-midnight-800 transition-colors duration-200"
            >
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-xl font-bold text-gray-100">Settings</h1>
          </div>

          <button onClick={handleSave} className="btn-primary">
            Save Changes
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* API Keys Section */}
        <section className="card">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">API Keys</h2>
          
          <div className="space-y-4">
            {/* Anthropic */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Anthropic API Key
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showKeys.anthropic ? 'text' : 'password'}
                    value={settings.apiKeys.anthropic}
                    onChange={(e) => setSettings(s => ({
                      ...s,
                      apiKeys: { ...s.apiKeys, anthropic: e.target.value }
                    }))}
                    placeholder="sk-ant-..."
                    className="input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeys(s => ({ ...s, anthropic: !s.anthropic }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  >
                    {showKeys.anthropic ? '🙈' : '👁️'}
                  </button>
                </div>
                <button
                  onClick={() => handleTestApi('anthropic')}
                  className="btn-secondary"
                >
                  Test
                </button>
              </div>
            </div>

            {/* ElevenLabs */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                ElevenLabs API Key
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showKeys.elevenlabs ? 'text' : 'password'}
                    value={settings.apiKeys.elevenlabs}
                    onChange={(e) => setSettings(s => ({
                      ...s,
                      apiKeys: { ...s.apiKeys, elevenlabs: e.target.value }
                    }))}
                    placeholder="xi-..."
                    className="input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeys(s => ({ ...s, elevenlabs: !s.elevenlabs }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  >
                    {showKeys.elevenlabs ? '🙈' : '👁️'}
                  </button>
                </div>
                <button
                  onClick={() => handleTestApi('elevenlabs')}
                  className="btn-secondary"
                >
                  Test
                </button>
              </div>
            </div>

            {/* Gemini */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Google Gemini API Key
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type={showKeys.gemini ? 'text' : 'password'}
                    value={settings.apiKeys.gemini}
                    onChange={(e) => setSettings(s => ({
                      ...s,
                      apiKeys: { ...s.apiKeys, gemini: e.target.value }
                    }))}
                    placeholder="AIza..."
                    className="input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeys(s => ({ ...s, gemini: !s.gemini }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  >
                    {showKeys.gemini ? '🙈' : '👁️'}
                  </button>
                </div>
                <button
                  onClick={() => handleTestApi('gemini')}
                  className="btn-secondary"
                >
                  Test
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Voice Settings Section */}
        <section className="card">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">Voice Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                ElevenLabs Voice ID
              </label>
              <input
                type="text"
                value={settings.voice.voiceId}
                onChange={(e) => setSettings(s => ({
                  ...s,
                  voice: { ...s.voice, voiceId: e.target.value }
                }))}
                placeholder="Enter voice ID..."
                className="input"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Stability: {settings.voice.stability}
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.voice.stability}
                  onChange={(e) => setSettings(s => ({
                    ...s,
                    voice: { ...s.voice, stability: parseFloat(e.target.value) }
                  }))}
                  className="w-full accent-jazz-amber"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Similarity: {settings.voice.similarity}
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.voice.similarity}
                  onChange={(e) => setSettings(s => ({
                    ...s,
                    voice: { ...s.voice, similarity: parseFloat(e.target.value) }
                  }))}
                  className="w-full accent-jazz-amber"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Style: {settings.voice.style}
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.voice.style}
                  onChange={(e) => setSettings(s => ({
                    ...s,
                    voice: { ...s.voice, style: parseFloat(e.target.value) }
                  }))}
                  className="w-full accent-jazz-amber"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Paths Section */}
        <section className="card">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">Paths</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Music Library
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={settings.paths.musicLibrary}
                  onChange={(e) => setSettings(s => ({
                    ...s,
                    paths: { ...s.paths, musicLibrary: e.target.value }
                  }))}
                  placeholder="/path/to/library/songs"
                  className="input flex-1"
                />
                <button onClick={() => handleBrowse('musicLibrary')} className="btn-secondary">
                  Browse
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Episodes Output
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={settings.paths.episodes}
                  onChange={(e) => setSettings(s => ({
                    ...s,
                    paths: { ...s.paths, episodes: e.target.value }
                  }))}
                  placeholder="/path/to/episodes"
                  className="input flex-1"
                />
                <button onClick={() => handleBrowse('episodes')} className="btn-secondary">
                  Browse
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Intro Jingle
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={settings.paths.jinglesIntro}
                  onChange={(e) => setSettings(s => ({
                    ...s,
                    paths: { ...s.paths, jinglesIntro: e.target.value }
                  }))}
                  placeholder="/path/to/jingles/intro.mp3"
                  className="input flex-1"
                />
                <button onClick={() => handleBrowse('jinglesIntro')} className="btn-secondary">
                  Browse
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Outro Jingle
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={settings.paths.jinglesOutro}
                  onChange={(e) => setSettings(s => ({
                    ...s,
                    paths: { ...s.paths, jinglesOutro: e.target.value }
                  }))}
                  placeholder="/path/to/jingles/outro.mp3"
                  className="input flex-1"
                />
                <button onClick={() => handleBrowse('jinglesOutro')} className="btn-secondary">
                  Browse
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Options Section */}
        <section className="card">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">Options</h2>
          
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.options.enableGeminiQC}
                onChange={(e) => setSettings(s => ({
                  ...s,
                  options: { ...s.options, enableGeminiQC: e.target.checked }
                }))}
                className="w-5 h-5 rounded border-midnight-700 bg-midnight-800 
                           text-jazz-amber focus:ring-jazz-amber focus:ring-offset-midnight-950"
              />
              <span className="text-gray-300">Enable Gemini QC</span>
              <span className="text-xs text-gray-600">(experimental)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.options.autoAdvanceSteps}
                onChange={(e) => setSettings(s => ({
                  ...s,
                  options: { ...s.options, autoAdvanceSteps: e.target.checked }
                }))}
                className="w-5 h-5 rounded border-midnight-700 bg-midnight-800 
                           text-jazz-amber focus:ring-jazz-amber focus:ring-offset-midnight-950"
              />
              <span className="text-gray-300">Auto-advance steps</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.options.skipCompletedSteps}
                onChange={(e) => setSettings(s => ({
                  ...s,
                  options: { ...s.options, skipCompletedSteps: e.target.checked }
                }))}
                className="w-5 h-5 rounded border-midnight-700 bg-midnight-800 
                           text-jazz-amber focus:ring-jazz-amber focus:ring-offset-midnight-950"
              />
              <span className="text-gray-300">Skip completed steps on re-run</span>
            </label>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;

