import type { Provider, Source, UserData, RootData } from "../types/search";

interface SearchParams {
  provider: Provider;
  apiKey: string;
  query: string;
  userData: UserData;
  settings: Record<string, unknown>;
}

export async function search(params: SearchParams): Promise<RootData> {
  const { provider, apiKey, query, userData, settings } = params;

  const searchQuery = buildSearchQuery(query, userData);

  switch (provider) {
    case "exa":
      return searchExa(apiKey, searchQuery, userData, settings);
    case "tavily":
      return searchTavily(apiKey, searchQuery, userData, settings);
    case "linkup":
      return searchLinkUp(apiKey, searchQuery, userData);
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
  apiKey: string,
  query: string,
  userData: UserData,
  settings: Record<string, unknown>
): Promise<RootData> {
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
  apiKey: string,
  query: string,
  userData: UserData,
  settings: Record<string, unknown>
): Promise<RootData> {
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
  apiKey: string,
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

  const response = await fetch("https://api.linkup.so/v1/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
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
    throw new Error(`LinkUp API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  console.log("LinkUp response:", data);

  let sources: Source[] = [];

  // LinkUp returns: { data: { university, yearGraduated, company }, sources: [...] }
  if (data.sources && Array.isArray(data.sources)) {
    sources = data.sources.map((source: Record<string, unknown>, index: number) => ({
      content: `University: ${data.data?.university || "N/A"}\nYear Graduated: ${data.data?.yearGraduated || "N/A"}\nCompany: ${data.data?.company || "N/A"}`,
      favicon: "",
      name: (source.title as string) || `Source ${index + 1}`,
      type: "website",
      url: source.url as string,
    }));
  }

    console.log("data", data)
  console.log("sources", sources)
  return {
    data: userData,
    sources,
  };
}
