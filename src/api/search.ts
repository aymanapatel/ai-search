import type { Provider, Source, UserData, RootData } from "../types/search";

interface SearchParams {
  provider: Provider;
  query: string;
  userData: UserData;
  settings: Record<string, unknown>;
}

export async function search(params: SearchParams): Promise<RootData> {
  const { provider, query, userData, settings } = params;

  const searchQuery = buildSearchQuery(query, userData);

  switch (provider) {
    case "exa":
      return searchExa(searchQuery, userData, settings);
    case "tavily":
      return searchTavily(searchQuery, userData, settings);
    case "linkup":
      return searchLinkUp(searchQuery, userData);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

function buildSearchQuery(query: string, userData: UserData): string {
  const parts = [query];
  if (userData.university) parts.push(userData.university);
  if (userData.company) parts.push(userData.company);
  return parts.join(" ");
}

async function searchExa(
  query: string,
  userData: UserData,
  settings: Record<string, unknown>
): Promise<RootData> {
  const apiKey = import.meta.env.VITE_EXA_API_KEY;
  if (!apiKey) throw new Error("Exa API key not configured");

  const response = await fetch("https://api.exa.ai/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      query,
      numResults: settings.numResults ?? 10,
      type: settings.type ?? "auto",
      category: settings.category ?? "web",
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Exa API error: ${error}`);
  }

  const data = await response.json();

  const sources: Source[] = (data.results || []).map((result: Record<string, unknown>) => ({
    content: (result.text as string) || (result.snippet as string) || "",
    favicon: (result.favicon as string) || "",
    name: (result.title as string) || (result.url as string),
    type: (result.type as string) || "website",
    url: result.url as string,
  }));

  return {
    data: userData,
    sources,
  };
}

async function searchTavily(
  query: string,
  userData: UserData,
  settings: Record<string, unknown>
): Promise<RootData> {
  const apiKey = import.meta.env.VITE_TAVILY_API_KEY;
  if (!apiKey) throw new Error("Tavily API key not configured");

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      max_results: settings.maxResults ?? 10,
      include_answer: settings.includeAnswer ?? true,
      include_raw_content: settings.includeRawContent ?? false,
      include_images: settings.includeImages ?? false,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Tavily API error: ${error}`);
  }

  const data = await response.json();

  const sources: Source[] = (data.results || []).map((result: Record<string, unknown>) => ({
    content: (result.content as string) || "",
    favicon: "",
    name: (result.title as string) || "",
    type: "website",
    url: result.url as string,
  }));

  return {
    data: userData,
    sources,
  };
}

async function searchLinkUp(
  query: string,
  userData: UserData,
): Promise<RootData> {
  const structuredOutputSchema = JSON.stringify({
    properties: {
      company: { description: "Company name they work for", type: "string" },
      yearGraduated: { description: "The graduated year", type: "string" },
      university: { description: "UK university they studied at", type: "string" },
    },
    type: "object",
  });

  const workerUrl = import.meta.env.VITE_WORKER_URL;
  if (!workerUrl) throw new Error("Worker URL not configured. Set VITE_WORKER_URL in your .env file.");

  const response = await fetch(workerUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      q: query,
      depth: "deep",
      outputType: "structured",
      includeImages: "false",
      structuredOutputSchema,
      includeSources: true,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Worker error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  console.log("LinkUp response:", data);

  let sources: Source[] = [];

  if (data.sources && Array.isArray(data.sources)) {
    const linkUpData = data.data || {};
    sources = data.sources.map((source: Record<string, unknown>, index: number) => ({
      content: `University: ${linkUpData.university ?? "N/A"}\nYear Graduated: ${linkUpData.yearGraduated ?? "N/A"}\nCompany: ${linkUpData.company ?? "N/A"}`,
      favicon: "",
      name: (source.title as string) || `Source ${index + 1}`,
      type: "website",
      url: source.url as string,
    }));
  }

  return {
    data: userData,
    sources,
  };
}
