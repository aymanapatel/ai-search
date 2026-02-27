import { useState } from "react";
import type { Source } from "../types/search";

interface SourceCardProps {
  source: Source;
}

const typeColors: Record<string, string> = {
  website: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  article: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  news: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  blog: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  documentation: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  default: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
};

export function SourceCard({ source }: SourceCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const typeClass = typeColors[source.type.toLowerCase()] || typeColors.default;
  const faviconSrc = source.favicon && !imageError 
    ? source.favicon 
    : source.url 
      ? `https://www.google.com/s2/favicons?domain=${new URL(source.url).hostname}&sz=32`
      : "";

  const truncateContent = (content: string, maxLength: number = 300) => {
    if (content.length <= maxLength) return content;
    return content.slice(0, maxLength).trim() + "...";
  };

  const urlHostname = source.url ? new URL(source.url).hostname : "";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700">
      <div className="p-4">
        <div className="flex items-start gap-3">
          {faviconSrc && (
            <img
              src={faviconSrc}
              alt=""
              className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-700 flex-shrink-0"
              onError={() => setImageError(true)}
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-medium text-gray-900 dark:text-white truncate">
                {source.name}
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeClass}`}>
                {source.type}
              </span>
            </div>
            {source.url && (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline truncate block"
              >
                {urlHostname}
              </a>
            )}
          </div>
        </div>

        <div className="mt-3">
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {expanded ? source.content : truncateContent(source.content)}
          </p>
          {source.content.length > 300 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline mt-2"
            >
              {expanded ? "Show less" : "Show more"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
