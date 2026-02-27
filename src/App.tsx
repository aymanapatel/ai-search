import { useState, useCallback } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import type { Provider, UserData, RootData } from "./types/search";
import { SearchConfig } from "./components/SearchConfig";
import { UserDataForm } from "./components/UserDataForm";
import { ResultsPanel } from "./components/ResultsPanel";
import { search } from "./api/search";
import providerConfigs from "./config/providers.json";

const queryClient = new QueryClient();

const DEFAULT_API_KEY = "ac9a98a8-647d-4071-8c69-ea812ec90742";

function SearchApp() {
  const [provider, setProvider] = useState<Provider>("linkup");
  const [apiKey, setApiKey] = useState(DEFAULT_API_KEY);
  const [settings, setSettings] = useState<Record<string, unknown>>(
    providerConfigs.linkup.defaultSettings
  );
  const [userData, setUserData] = useState<UserData>({
    university: "",
    yearGraduated: "",
    company: "",
  });
  const [query, setQuery] = useState("");
  const [searchParams, setSearchParams] = useState<{
    provider: Provider;
    apiKey: string;
    query: string;
    userData: UserData;
    settings: Record<string, unknown>;
  } | null>(null);

  const { data, isLoading, error } = useQuery<RootData>({
    queryKey: ["search", searchParams],
    queryFn: () => search(searchParams!),
    enabled: !!searchParams,
  });

  const handleSearch = useCallback(() => {
    if (!query.trim() || !apiKey.trim()) return;
    setSearchParams({ provider, apiKey, query, userData, settings });
  }, [provider, apiKey, query, userData, settings]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            AI Search Integration
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Search using Exa or Tavily with your profile context
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-6">
            <SearchConfig
              provider={provider}
              apiKey={apiKey}
              settings={settings}
              onProviderChange={(p) => {
                setProvider(p);
                setSettings(providerConfigs[p].defaultSettings);
              }}
              onApiKeyChange={setApiKey}
              onSettingsChange={setSettings}
            />

            <UserDataForm data={userData} onChange={setUserData} />

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Search Query
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Enter your search query..."
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={handleSearch}
                  disabled={!query.trim() || isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  Search
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ResultsPanel
              sources={data?.sources || []}
              userData={userData}
              isLoading={isLoading}
              error={error ? (error as Error).message : null}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SearchApp />
    </QueryClientProvider>
  );
}

export default App;
