export type ActionKind =
  "script" | "scene" | "automation" | "service" | "webhook";

export interface AlexaAction {
  id: string;
  title: string;
  subtitle: string;
  kind: ActionKind;
  source: "Home Assistant" | "Custom";
  execute: () => Promise<void>;
}

export interface ActionBackend {
  listActions(): Promise<AlexaAction[]>;
}

export interface Preferences {
  homeAssistantUrl: string;
  homeAssistantToken: string;
  customActions?: string;
  showAutomations: boolean;
}

export type CustomActionConfig =
  | {
      id: string;
      name: string;
      type: "service";
      domain: string;
      service: string;
      data?: Record<string, unknown>;
    }
  | {
      id: string;
      name: string;
      type: "webhook";
      webhookId: string;
      method?: "POST" | "PUT";
      body?: Record<string, unknown>;
    };
