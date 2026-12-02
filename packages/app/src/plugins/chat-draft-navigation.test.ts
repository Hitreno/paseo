import { router } from "expo-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { navigateToWorkspace } from "@/stores/navigation-active-workspace-store";
import { openPluginChatDraft } from "./chat-draft-navigation";

vi.mock("expo-router", () => ({ router: { push: vi.fn(), replace: vi.fn() } }));
vi.mock("@/stores/draft-keys", () => ({ generateDraftId: () => "draft-1" }));
vi.mock("@/stores/navigation-active-workspace-store", () => ({ navigateToWorkspace: vi.fn() }));
vi.mock("./client-state/source", () => ({
  createPluginClientStateSource: () => ({
    getProject: (ref: { id: string }) =>
      ref.id === "project-1" ? { displayName: "Project", rootPath: "/repo" } : null,
    getWorkspace: (ref: { id: string }) =>
      ref.id === "workspace-1" ? { directory: "/checkout" } : null,
  }),
}));

const project = { kind: "project", id: "project-1", hostId: "remote", key: "project-key" } as const;
const workspace = {
  kind: "workspace",
  id: "workspace-1",
  hostId: "remote",
  key: "workspace-key",
} as const;

describe("openPluginChatDraft", () => {
  beforeEach(() => vi.clearAllMocks());

  it("opens the native new-workspace draft with a project and provider", () => {
    openPluginChatDraft({
      kind: "project",
      ref: project,
      directory: "/checkout",
      provider: "pi-chat",
    });
    expect(router.push).toHaveBeenCalledWith(
      "/new?serverId=remote&dir=%2Fcheckout&name=Project&projectId=project-1&draftId=draft-1&chatProvider=pi-chat",
    );
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("can replace a plugin screen with a native draft", () => {
    openPluginChatDraft({ kind: "project", ref: project, provider: "pi", replace: true });
    expect(router.replace).toHaveBeenCalledWith(
      "/new?serverId=remote&dir=%2Frepo&name=Project&projectId=project-1&draftId=draft-1&chatProvider=pi",
    );
    expect(router.push).not.toHaveBeenCalled();
  });

  it("opens a draft tab in the selected workspace rather than the tab picker", () => {
    openPluginChatDraft({ kind: "workspace", ref: workspace, provider: "pi" });
    expect(navigateToWorkspace).toHaveBeenCalledWith({
      serverId: "remote",
      workspaceId: "workspace-1",
      asTab: true,
      target: {
        kind: "draft",
        draftId: "draft-1",
        setup: {
          provider: "pi",
          cwd: "/checkout",
          modeId: null,
          model: null,
          thinkingOptionId: null,
          providerOptions: {},
        },
      },
    });
  });

  it("does not navigate to another project or workspace when the target is missing", () => {
    expect(() =>
      openPluginChatDraft({ kind: "project", ref: { ...project, id: "missing" }, provider: "pi" }),
    ).toThrow("Project is unavailable");
    expect(() =>
      openPluginChatDraft({
        kind: "workspace",
        ref: { ...workspace, id: "missing" },
        provider: "pi",
      }),
    ).toThrow("Workspace is unavailable");
    expect(router.push).not.toHaveBeenCalled();
    expect(navigateToWorkspace).not.toHaveBeenCalled();
  });
});
