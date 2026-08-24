import { HomeAssistantBackend } from "./home-assistant";
import { Preferences } from "../types";

export function createBackend(preferences: Preferences) {
  return new HomeAssistantBackend(preferences);
}
