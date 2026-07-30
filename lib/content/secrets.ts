import { locationCategories, type SecretCategory } from "./locations";
import { wordCategories } from "./words";
import type { SecretType } from "@/features/game/types";

export function getCategories(secretType: SecretType): SecretCategory[] {
  return secretType === "locations" ? locationCategories : wordCategories;
}

export function getCategory(secretType: SecretType, categoryId: string): SecretCategory | null {
  return getCategories(secretType).find((category) => category.id === categoryId) ?? null;
}

export function getAllEntries(secretType: SecretType): string[] {
  return getCategories(secretType).flatMap((category) => category.entries);
}
