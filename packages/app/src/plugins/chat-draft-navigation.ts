import type { PluginChatDraftTarget } from "@getpaseo/plugin/client";
import { router } from "expo-router";
import { generateDraftId } from "@/stores/draft-keys";
import { navigateToWorkspace } from "@/stores/navigation-active-workspace-store";
import { buildNewWorkspaceRoute } from "@/utils/host-routes";
import { createPluginClientStateSource } from "./client-state/source";

const source = createPluginClientStateSource();

export function openPluginChatDraft(target: PluginChatDraftTarget): void {
  const provider = target.provider.trim();
  if (!provider) throw new Error("A chat draft requires a provider.");
  const draftId = generateDraftId();
  if (target.kind === "workspace") {
    const workspace = source.getWorkspace(target.ref);
    if (!workspace) throw new Error("Workspace is unavailable on the requested host.");
    navigateToWorkspace({
      serverId: target.ref.hostId,
      workspaceId: target.ref.id,
      asTab: true,
      target: {
        kind: "draft",
        draftId,
        setup: {
          provider,
          cwd: workspace.directory,
          modeId: null,
          model: null,
          thinkingOptionId: null,
          providerOptions: {},
        },
      },
    });
    return;
  }
  const project = source.getProject(target.ref);
  if (!project) throw new Error("Project is unavailable on the requested host.");
  const route = buildNewWorkspaceRoute({
    serverId: target.ref.hostId,
    projectId: target.ref.id,
    sourceDirectory: target.directory ?? project.rootPath,
    displayName: project.displayName,
    draftId,
    chatProvider: provider,
  });
  if (target.replace) router.replace(route);
  else router.push(route);
}
