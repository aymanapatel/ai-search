import { useState } from "react";
import type { Source, UserData } from "../types/search";
import { SourceCard } from "./SourceCard";

interface ResultsPanelProps {
  sources: Source[];
  userData: UserData;
  isLoading: boolean;
  error: string | null;
}

type FilterType = "all" | "website" | "article" | "news" | "blog" | "documentation";

export function ResultsPanel({ sources, userData, isLoading, error }: ResultsPanelProps) {
  const [filter, setFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSources = sources.filter((source) => {
    const matchesFilter = filter === "all" || source.type.toLowerCase() === filter;
    const matchesSearch =
      searchQuery === "" ||
      source.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      source.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const typeCounts = sources.reduce((acc, source) => {
    const type = source.type.toLowerCase();
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
          <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Searching...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <h3 className="text-red-800 dark:text-red-200 font-medium">Error</h3>
          <p className="text-red-600 dark:text-red-300 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Search Results
          {sources.length > 0 && (
            <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
              ({filteredSources.length} of {sources.length})
            </span>
          )}
        </h2>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter results..."
            className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          All ({sources.length})
        </button>
        {Object.entries(typeCounts).map(([type, count]) => (
          <button
            key={type}
            onClick={() => setFilter(type as FilterType)}
            className={`px-3 py-1 rounded-full text-sm font-medium capitalize transition-colors ${
              filter === type
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            {type} ({count})
          </button>
        ))}
      </div>

      {userData.university && (
        <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
          <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100">Profile Context</h4>
          <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
            {userData.university}
            {userData.yearGraduated && ` (Class of ${userData.yearGraduated})`}
            {userData.company && ` • ${userData.company}`}
          </p>
        </div>
      )}

      {filteredSources.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          {sources.length === 0
            ? "Enter a search query and click Search to find results"
            : "No results match your filter"}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSources.map((source, index) => (
            <SourceCard key={`${source.url}-${index}`} source={source} />
          ))}
        </div>
      )}
    </div>
  );
}
