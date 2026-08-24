import {
  AlexaAction,
  ActionBackend,
  CustomActionConfig,
  Preferences,
} from "../types";
import { BackendError, requestJson } from "../lib/http";

interface HomeAssistantState {
  entity_id: string;
  state: string;
  attributes: { friendly_name?: string };
}

const DOMAIN_LABELS = {
  script: "Script",
  scene: "Scene",
  automation: "Automation",
} as const;

export class HomeAssistantBackend implements ActionBackend {
  private readonly baseUrl: string;

  constructor(private readonly preferences: Preferences) {
    this.baseUrl = preferences.homeAssistantUrl.replace(/\/+$/, "");
  }

  async listActions(): Promise<AlexaAction[]> {
    const [discovered, custom] = await Promise.all([
      this.listDiscoveredActions(),
      this.listCustomActions(),
    ]);
    return [...custom, ...discovered].sort((a, b) =>
      a.title.localeCompare(b.title),
    );
  }

  private async listDiscoveredActions(): Promise<AlexaAction[]> {
    const states = await this.api<HomeAssistantState[]>("/api/states");
    const allowedDomains = new Set([
      "script",
      "scene",
      ...(this.preferences.showAutomations ? ["automation"] : []),
    ]);

    return states.flatMap((entity): AlexaAction[] => {
      const [domain] = entity.entity_id.split(".");
      if (!allowedDomains.has(domain) || !(domain in DOMAIN_LABELS)) return [];
      if (domain === "automation" && entity.state === "off") return [];

      const kind = domain as keyof typeof DOMAIN_LABELS;
      return [
        {
          id: entity.entity_id,
          title: entity.attributes.friendly_name || entity.entity_id,
          subtitle: `${DOMAIN_LABELS[kind]} · ${entity.entity_id}`,
          kind,
          source: "Home Assistant",
          execute: () =>
            this.callService(
              domain,
              domain === "automation" ? "trigger" : "turn_on",
              { entity_id: entity.entity_id },
            ),
        },
      ];
    });
  }

  private async listCustomActions(): Promise<AlexaAction[]> {
    const raw = this.preferences.customActions?.trim();
    if (!raw) return [];

    let configs: CustomActionConfig[];
    try {
      configs = JSON.parse(raw) as CustomActionConfig[];
    } catch {
      throw new BackendError("Custom Actions must be a valid JSON array.");
    }

    if (!Array.isArray(configs))
      throw new BackendError("Custom Actions must be a JSON array.");

    return configs.map((config) => {
      if (!config.id || !config.name)
        throw new BackendError("Every custom action needs an id and name.");

      if (config.type === "service") {
        if (!config.domain || !config.service)
          throw new BackendError(
            `Service action “${config.name}” needs a domain and service.`,
          );
        return {
          id: `custom:${config.id}`,
          title: config.name,
          subtitle: `Custom Service · ${config.domain}.${config.service}`,
          kind: "service",
          source: "Custom",
          execute: () =>
            this.callService(config.domain, config.service, config.data ?? {}),
        };
      }

      if (config.type === "webhook") {
        if (!config.webhookId)
          throw new BackendError(
            `Webhook action “${config.name}” needs a webhookId.`,
          );
        return {
          id: `custom:${config.id}`,
          title: config.name,
          subtitle: `Custom Webhook · ${config.webhookId}`,
          kind: "webhook",
          source: "Custom",
          execute: () => this.callWebhook(config),
        };
      }

      throw new BackendError("A custom action has an unsupported type.");
    });
  }

  private async callService(
    domain: string,
    service: string,
    data: Record<string, unknown>,
  ): Promise<void> {
    await this.api(
      `/api/services/${encodeURIComponent(domain)}/${encodeURIComponent(service)}`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  }

  private async callWebhook(
    config: Extract<CustomActionConfig, { type: "webhook" }>,
  ): Promise<void> {
    await requestJson(
      `${this.baseUrl}/api/webhook/${encodeURIComponent(config.webhookId)}`,
      {
        method: config.method ?? "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config.body ?? {}),
      },
    );
  }

  private async api<T = unknown>(path: string, init?: RequestInit): Promise<T> {
    return requestJson<T>(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.preferences.homeAssistantToken}`,
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  }
}
