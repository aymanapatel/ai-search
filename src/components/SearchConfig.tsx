import { useState, useEffect } from "react";
import type { Provider, ProviderConfig } from "../types/search";
import providerConfigs from "../config/providers.json";

interface SearchConfigProps {
  provider: Provider;
  apiKey: string;
  settings: Record<string, unknown>;
  onProviderChange: (provider: Provider) => void;
  onApiKeyChange: (apiKey: string) => void;
  onSettingsChange: (settings: Record<string, unknown>) => void;
}

const providers = Object.entries(providerConfigs).map(([key, value]) => ({
  id: key as Provider,
  ...value,
})) as (ProviderConfig & { id: Provider })[];

export function SearchConfig({
  provider,
  apiKey,
  settings,
  onProviderChange,
  onApiKeyChange,
  onSettingsChange,
}: SearchConfigProps) {
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    const config = providerConfigs[provider];
    if (config && Object.keys(settings).length === 0) {
      onSettingsChange(config.defaultSettings);
    }
  }, [provider]);

  const handleSettingsChange = (value: string) => {
    try {
      const parsed = JSON.parse(value);
      setJsonError(null);
      onSettingsChange(parsed);
    } catch {
      setJsonError("Invalid JSON");
    }
  };

  const currentConfig = providerConfigs[provider];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 space-y-4">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Search Configuration
      </h2>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Provider
        </label>
        <select
          value={provider}
          onChange={(e) => onProviderChange(e.target.value as Provider)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {providers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          API Key
        </label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
          placeholder={`Enter ${currentConfig.name} API key`}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Settings (JSON)
        </label>
        <textarea
          value={JSON.stringify(settings, null, 2)}
          onChange={(e) => handleSettingsChange(e.target.value)}
          rows={8}
          className={`w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-blue-500 ${
            jsonError ? "border-red-500" : "border-gray-300 dark:border-gray-600"
          }`}
        />
        {jsonError && (
          <p className="text-red-500 text-sm mt-1">{jsonError}</p>
        )}
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Available settings for {currentConfig.name}:
        </p>
        <ul className="text-xs text-gray-500 dark:text-gray-400 mt-1 space-y-1">
          {currentConfig.settingsSchema &&
            Object.entries(currentConfig.settingsSchema).map(([key, schema]) => (
              <li key={key}>
                <code className="bg-gray-100 dark:bg-gray-600 px-1 rounded">{key}</code>
                : {schema.description} ({schema.type})
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
