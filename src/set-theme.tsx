import { Action, ActionPanel, Icon, List } from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { useMemo } from "react";
import { executeThemectl, runThemectl, showThemectlError } from "./utils";

type themeJSON = {
  id: string;
  appearance: string;
};

async function listThemes() {
  return executeThemectl(["ls", "--json"]);
}

export default function Command() {
  const { data, isLoading } = usePromise(listThemes, [], {
    onError(error) {
      void showThemectlError(error);
    },
  });

  const groups = useMemo(() => {
    let items: themeJSON[] = [];
    try {
      items = data?.stdout ? JSON.parse(data.stdout) : [];
    } catch {
      items = [];
    }

    const byAppearance = new Map<string, themeJSON[]>();
    for (const item of items) {
      const list = byAppearance.get(item.appearance) ?? [];
      list.push(item);
      byAppearance.set(item.appearance, list);
    }
    return [...byAppearance.entries()];
  }, [data]);

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search themes…">
      {groups.map(([appearance, items]) => (
        <List.Section key={appearance} title={appearance} subtitle={`${items.length}`}>
          {items.map((item) => {
            const [name, variant = ""] = item.id.split(":");
            return (
              <List.Item
                key={item.id}
                icon={item.appearance === "dark" ? Icon.Moon : Icon.Sun}
                title={name}
                subtitle={variant}
                keywords={[name, variant, item.appearance]}
                accessories={[{ tag: item.appearance }]}
                actions={
                  <ActionPanel>
                    <Action
                      title="Set Theme"
                      onAction={() =>
                        runThemectl(["set", item.id], `Set theme: ${item.id}`, `Setting theme: ${item.id}`)
                      }
                    />
                    <Action.CopyToClipboard title="Copy Theme ID" content={item.id} />
                  </ActionPanel>
                }
              />
            );
          })}
        </List.Section>
      ))}
    </List>
  );
}
