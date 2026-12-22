import { connection } from "next/server";
import { cache } from "react";
import { API_BASE_URL } from "@/lib/api";

export interface WasteCategory {
  id: string;
  name: string;
  description: string;
  image: string;
  acceptedExamples: string[];
  pricePerKg: number;
  active: boolean;
}

export interface CategoriesResult {
  categories: WasteCategory[];
  error: boolean;
}

function isWasteCategory(value: unknown): value is WasteCategory {
  if (!value || typeof value !== "object") return false;
  const category = value as Record<string, unknown>;
  return (
    typeof category.id === "string" &&
    typeof category.name === "string" &&
    typeof category.description === "string" &&
    typeof category.image === "string" &&
    typeof category.pricePerKg === "number" &&
    typeof category.active === "boolean" &&
    Array.isArray(category.acceptedExamples) &&
    category.acceptedExamples.every((example) => typeof example === "string")
  );
}

function getServerApiBaseUrl(): string {
  const serviceUrl = process.env.BACKEND_SERVICE_URL?.trim();
  if (serviceUrl) {
    return `${serviceUrl.replace(/\/$/, "")}/api`;
  }
  return API_BASE_URL;
}

export const getActiveCategories = cache(async (): Promise<CategoriesResult> => {
  await connection();

  try {
    const response = await fetch(`${getServerApiBaseUrl()}/categories`, { cache: "no-store" });
    if (!response.ok) {
      return { categories: [], error: true };
    }

    const data = (await response.json()) as { categories?: unknown };
    if (!Array.isArray(data.categories)) {
      return { categories: [], error: true };
    }

    const categories = data.categories.filter(isWasteCategory).filter((category) => category.active);
    return { categories, error: false };
  } catch (error) {
    console.warn(
      "[public-api] Failed to load waste categories:",
      error instanceof Error ? error.message : error,
    );
    return { categories: [], error: true };
  }
});
