import {
  Action,
  ActionPanel,
  Color,
  Icon,
  Keyboard,
  List,
  Toast,
  getPreferenceValues,
  openExtensionPreferences,
  showToast,
} from "@raycast/api";
import { useCachedPromise } from "@raycast/utils";
import { createBackend } from "./backends";
import { AlexaAction, Preferences } from "./types";

function iconFor(action: AlexaAction): { source: Icon; tintColor?: Color } {
  switch (action.kind) {
    case "scene":
      return { source: Icon.Stars, tintColor: Color.Purple };
    case "automation":
      return { source: Icon.Bolt, tintColor: Color.Yellow };
    case "webhook":
      return { source: Icon.Link, tintColor: Color.Blue };
    case "service":
      return { source: Icon.Gear, tintColor: Color.SecondaryText };
    default:
      return { source: Icon.Play, tintColor: Color.Orange };
  }
}

export default function RunActions() {
  const preferences = getPreferenceValues<Preferences>();
  const backend = createBackend(preferences);
  const { data, error, isLoading, revalidate } = useCachedPromise(
    () => backend.listActions(),
    [],
    {
      keepPreviousData: true,
    },
  );

  async function run(action: AlexaAction) {
    const toast = await showToast({
      style: Toast.Style.Animated,
      title: `Running ${action.title}…`,
    });
    try {
      await action.execute();
      toast.style = Toast.Style.Success;
      toast.title = `Ran ${action.title}`;
    } catch (runError) {
      toast.style = Toast.Style.Failure;
      toast.title = `Could not run ${action.title}`;
      toast.message =
        runError instanceof Error ? runError.message : String(runError);
    }
  }

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search routines, scenes, and actions…"
    >
      {error ? (
        <List.EmptyView
          icon={Icon.Warning}
          title="Could Not Load Actions"
          description={error.message}
          actions={
            <ActionPanel>
              <Action
                title="Try Again"
                icon={Icon.ArrowClockwise}
                onAction={revalidate}
              />
              <Action
                title="Open Extension Preferences"
                icon={Icon.Gear}
                onAction={openExtensionPreferences}
              />
            </ActionPanel>
          }
        />
      ) : data?.length === 0 ? (
        <List.EmptyView
          icon={Icon.House}
          title="No Actions Found"
          description="Create a Home Assistant script or scene, or add a custom action in preferences."
          actions={
            <ActionPanel>
              <Action
                title="Open Extension Preferences"
                icon={Icon.Gear}
                onAction={openExtensionPreferences}
              />
              <Action
                title="Refresh"
                icon={Icon.ArrowClockwise}
                onAction={revalidate}
              />
            </ActionPanel>
          }
        />
      ) : (
        data?.map((action) => (
          <List.Item
            key={action.id}
            icon={iconFor(action)}
            title={action.title}
            subtitle={action.subtitle}
            accessories={[{ text: action.source }]}
            actions={
              <ActionPanel>
                <Action
                  title="Run Action"
                  icon={Icon.Play}
                  onAction={() => run(action)}
                />
                <Action
                  title="Refresh"
                  icon={Icon.ArrowClockwise}
                  shortcut={Keyboard.Shortcut.Common.Refresh}
                  onAction={revalidate}
                />
                <Action
                  title="Open Extension Preferences"
                  icon={Icon.Gear}
                  onAction={openExtensionPreferences}
                />
              </ActionPanel>
            }
          />
        ))
      )}
    </List>
  );
}
