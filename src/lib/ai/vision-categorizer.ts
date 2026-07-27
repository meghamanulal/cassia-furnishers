/**
 * AI Product Categorization
 *
 * Flat ZIP imports (no folders) use filename heuristics by default.
 * When OPENAI_API_KEY is set, OpenAI Vision analyzes each image.
 */

import type { FurnitureCategory, IImageAnalysisResult } from "@/types";
import { FILENAME_CATEGORY_KEYWORDS } from "@/lib/constants";
import { generateProductName, generateSlug } from "@/lib/utils/slug";
import { VISION_PROMPT } from "./vision-prompt";

export interface VisionCategorizerConfig {
  apiKey?: string;
  model?: string;
  confidenceThreshold?: number;
}

const CATEGORY_MAP: Record<FurnitureCategory, string> = {
  Chair: "Chairs",
  Bed: "Beds",
  Sofa: "Sofas",
  Table: "Dining Tables",
  Wardrobe: "Wardrobes",
  Bookshelf: "Bookshelves",
  "TV Unit": "TV Units",
  Outdoor: "Outdoor Furniture",
};

const VALID_CATEGORIES = new Set<string>([
  "Chair",
  "Bed",
  "Sofa",
  "Table",
  "Wardrobe",
  "Bookshelf",
  "TV Unit",
  "Outdoor",
]);

export function categorizeByFilename(filename: string): IImageAnalysisResult {
  const lower = filename.toLowerCase().replace(/\.[^/.]+$/, "");

  for (const [keyword, categoryName] of Object.entries(
    FILENAME_CATEGORY_KEYWORDS
  )) {
    if (lower.includes(keyword)) {
      const furnitureCategory = Object.entries(CATEGORY_MAP).find(
        ([, name]) => name === categoryName
      )?.[0] as FurnitureCategory;

      return {
        category: furnitureCategory ?? "Chair",
        confidence: 0.6,
        suggestedName: generateProductName(filename),
      };
    }
  }

  return {
    category: "Chair",
    confidence: 0.3,
    suggestedName: generateProductName(filename),
  };
}

function parseVisionResponse(content: string): IImageAnalysisResult {
  const parsed = JSON.parse(content) as {
    category?: string;
    confidence?: number;
    suggestedName?: string;
    materials?: string[];
    colors?: string[];
  };

  const category = VALID_CATEGORIES.has(parsed.category ?? "")
    ? (parsed.category as FurnitureCategory)
    : "Chair";

  return {
    category,
    confidence: parsed.confidence ?? 0.8,
    suggestedName: parsed.suggestedName ?? "Imported Product",
    materials: parsed.materials,
    colors: parsed.colors,
  };
}

/**
 * Analyze image with OpenAI Vision API.
 * Falls back to filename heuristics on failure.
 */
export async function analyzeImageWithVision(
  imageBuffer: Buffer,
  config: VisionCategorizerConfig,
  filename = "image.jpg"
): Promise<IImageAnalysisResult> {
  const { apiKey, model = "gpt-4o" } = config;

  if (!apiKey) {
    return categorizeByFilename(filename);
  }

  const base64 = imageBuffer.toString("base64");
  const mimeType = filename.endsWith(".png") ? "image/png" : "image/jpeg";

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: VISION_PROMPT },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64}`,
                detail: "low",
              },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 300,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error("OpenAI Vision error:", error);
    return categorizeByFilename(filename);
  }

  const data = (await response.json()) as {
    choices: { message: { content: string } }[];
  };

  const content = data.choices[0]?.message?.content;
  if (!content) return categorizeByFilename(filename);

  try {
    return parseVisionResponse(content);
  } catch {
    return categorizeByFilename(filename);
  }
}

export function mapFurnitureCategoryToDbCategory(
  category: FurnitureCategory
): string {
  return CATEGORY_MAP[category] ?? "Chairs";
}

export function buildProductFromAnalysis(
  filename: string,
  analysis: IImageAnalysisResult
): { name: string; slug: string; categoryName: string } {
  const name = analysis.suggestedName || generateProductName(filename);
  const slug = generateSlug(name);
  const categoryName = mapFurnitureCategoryToDbCategory(analysis.category);

  return { name, slug, categoryName };
}
