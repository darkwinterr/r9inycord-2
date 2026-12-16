/*
 * CopyUserId — Vencord userplugin
 * Adds a "Copy User ID" item to user and message context menus,
 * without needing Developer Mode.
 *
 * 100% client-side: reads IDs already in memory and writes to your clipboard.
 */

import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import { definePluginSettings } from "@api/Settings";
import { Logger } from "@utils/Logger";
import definePlugin, { OptionType } from "@utils/types";
import { Menu, showToast } from "@webpack/common";

const logger = new Logger("CopyUserId");

const settings = definePluginSettings({
    showOnMessages: {
        type: OptionType.BOOLEAN,
        description: "Also add \"Copy Author ID\" to the message context menu",
        default: true
    },
    showToast: {
        type: OptionType.BOOLEAN,
        description: "Show a toast after copying",
        default: true
    }
});

const isSnowflake = (v: unknown): v is string => typeof v === "string" && /^\d{15,25}$/.test(v);

async function copyId(id: string) {
    try {
        const native = (window as any).DiscordNative?.clipboard;
        if (typeof native?.copy === "function") native.copy(id);
        else await navigator.clipboard.writeText(id);

        if (settings.store.showToast) {
            showToast({ text: `Copied ${id}`, variant: "success" });
        }
    } catch (e) {
        logger.error("Failed to copy ID", e);
        try {
            showToast({ text: "Couldn't copy ID", variant: "critical" });
        } catch { /* toast module unavailable — ignore */ }
    }
}

function buildItem(menuId: string, label: string, id: string) {
    return (
        <Menu.MenuItem
            id={menuId}
            label={label}
            action={() => void copyId(id)}
        />
    );
}

const userContextPatch: NavContextMenuPatchCallback = (children, props: { user?: { id?: string; }; }) => {
    try {
        const id = props?.user?.id;
        if (!isSnowflake(id)) return;
        children.push(
            <Menu.MenuSeparator />,
            buildItem("vc-copy-user-id", "Copy User ID", id)
        );
    } catch (e) {
        logger.error("user-context patch failed", e);
    }
};

const messageContextPatch: NavContextMenuPatchCallback = (children, props: { message?: { author?: { id?: string; }; }; }) => {
    try {
        if (!settings.store.showOnMessages) return;
        const id = props?.message?.author?.id;
        if (!isSnowflake(id)) return;
        children.push(buildItem("vc-copy-author-id", "Copy Author ID", id));
    } catch (e) {
        logger.error("message context patch failed", e);
    }
};

export default definePlugin({
    name: "CopyUserId",
    description: "Adds a \"Copy User ID\" option to user and message context menus (no Developer Mode required).",
    authors: [{ name: "rain", id: 0n }],
    settings,

    contextMenus: {
        "user-context": userContextPatch,
        "message": messageContextPatch
    }
});
