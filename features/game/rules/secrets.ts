import type { GameSettings, Secret } from "../types";
import { getAllEntries, getCategory } from "@/lib/content/secrets";
import { createId } from "@/lib/utils/ids";
import { pickOne } from "@/lib/utils/random";

export function selectSecret(settings: GameSettings): Secret {
  const entries =
    settings.categoryId === "custom"
      ? settings.customSecrets
      : settings.categoryId === "all"
        ? getAllEntries(settings.secretType)
        : getCategory(settings.secretType, settings.categoryId)?.entries;

  const usableEntries = [...new Set((entries ?? []).map((entry) => entry.trim()).filter(Boolean))];

  if (usableEntries.length === 0) {
    throw new Error("No usable secrets are available.");
  }

  return {
    id: createId("secret"),
    type: settings.secretType,
    categoryId: settings.categoryId,
    value: pickOne(usableEntries),
  };
}
