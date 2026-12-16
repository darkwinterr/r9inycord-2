/*
 * DeletedMessageLogger — Vencord userplugin
 * Keeps messages that get deleted visible in your client, tints them red,
 * and keeps a local session log you can view with /deletedlog.
 *
 * How it works (100% client-side):
 *  - A local Flux interceptor sees incoming MESSAGE_DELETE / MESSAGE_DELETE_BULK
 *    events from the gateway (already in memory) and stops them from reaching
 *    the local MessageStore, so the message simply stays on your screen.
 *  - Nothing is sent to Discord. No API requests, no packets.
 *  - The log is in memory only and is cleared when you restart Discord.
 *
 * NOTE: Don't enable this together with Vencord's built-in MessageLogger;
 *       they do the same job and would fight over the same events.
 */

import { ApplicationCommandInputType, sendBotMessage } from "@api/Commands";
import { definePluginSettings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { Logger } from "@utils/Logger";
import definePlugin, { OptionType } from "@utils/types";
import { FluxDispatcher, MessageStore, React, UserStore } from "@webpack/common";

const logger = new Logger("DeletedMessageLogger");
const STYLE_ID = "vc-deleted-msg-logger-style";

interface LoggedDeletion {
    id: string;
    channelId: string;
    authorId: string;
    authorName: string;
    content: string;
    attachments: number;
    deletedAt: number;
}

const settings = definePluginSettings({
    ignoreSelf: {
        type: OptionType.BOOLEAN,
        description: "Let your own deletions go through normally",
        default: true
    },
    ignoreBots: {
        type: OptionType.BOOLEAN,
        description: "Ignore messages deleted from bots",
        default: false
    },
    maxEntries: {
        type: OptionType.NUMBER,
        description: "Max deleted messages to keep per session",
        default: 500
    }
});

// ---- state -----------------------------------------------------------------

const deleted = new Map<string, LoggedDeletion>(); // key: message id
const listeners = new Set<() => void>();

const isSnowflake = (v: unknown): v is string => typeof v === "string" && /^\d{15,25}$/.test(v);

function notify() {
    // defer so we never call React setState synchronously inside a Flux dispatch
    setTimeout(() => {
        for (const l of listeners) {
            try { l(); } catch (e) { logger.error("listener failed", e); }
        }
    }, 0);
}

// ---- styling ---------------------------------------------------------------

function rebuildStyle() {
    try {
        let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
        if (!el) {
            el = document.createElement("style");
            el.id = STYLE_ID;
            document.head.appendChild(el);
        }
        const ids = [...deleted.keys()].filter(isSnowflake);
        el.textContent = ids.length
            ? `${ids.map(id => `#message-content-${id}`).join(",\n")} {
    color: var(--text-feedback-critical, var(--status-danger, #f23f43)) !important;
}`
            : "";
    } catch (e) {
        logger.error("Failed to rebuild style", e);
    }
}

// ---- interception ----------------------------------------------------------

/** Returns true if we decided to keep (i.e. hide the deletion of) this message. */
function tryKeep(channelId: string, messageId: string): boolean {
    if (!isSnowflake(channelId) || !isSnowflake(messageId)) return false;
    if (deleted.has(messageId)) return true;

    const msg: any = MessageStore.getMessage(channelId, messageId);
    if (!msg) return false; // not loaded locally — nothing to keep

    const me = UserStore.getCurrentUser()?.id;
    if (settings.store.ignoreSelf && msg.author?.id === me) return false;
    if (settings.store.ignoreBots && msg.author?.bot) return false;

    deleted.set(messageId, {
        id: messageId,
        channelId,
        authorId: msg.author?.id ?? "unknown",
        authorName: msg.author?.globalName ?? msg.author?.username ?? "unknown",
        content: typeof msg.content === "string" ? msg.content : "",
        attachments: Array.isArray(msg.attachments) ? msg.attachments.length : 0,
        deletedAt: Date.now()
    });

    // cap memory usage
    const max = Math.max(10, settings.store.maxEntries ?? 500);
    while (deleted.size > max) {
        const oldest = deleted.keys().next().value;
        if (oldest === undefined) break;
        deleted.delete(oldest);
    }
    return true;
}

/** Flux interceptor: returning true stops the action from reaching local stores. */
function interceptor(action: any): boolean {
    try {
        if (!action || action.mlDeleted) return false;

        if (action.type === "MESSAGE_DELETE") {
            const kept = tryKeep(action.channelId, action.id);
            if (kept) { rebuildStyle(); notify(); }
            return kept;
        }

        if (action.type === "MESSAGE_DELETE_BULK" && Array.isArray(action.ids)) {
            const passThrough = action.ids.filter((id: string) => !tryKeep(action.channelId, id));
            if (passThrough.length !== action.ids.length) { rebuildStyle(); notify(); }
            if (passThrough.length === 0) return true;
            action.ids = passThrough; // let the ones we didn't keep be deleted normally
        }
    } catch (e) {
        logger.error("Interceptor error (event passed through untouched)", e);
    }
    return false;
}

// ---- UI --------------------------------------------------------------------

function DeletedAccessory(props: Record<string, any>) {
    const message: { id: string; } = props.message;
    const [, force] = React.useReducer((x: number) => x + 1, 0);

    React.useEffect(() => {
        listeners.add(force);
        return () => void listeners.delete(force);
    }, []);

    const entry = deleted.get(message?.id);
    if (!entry) return null;

    return (
        <div style={{
            color: "var(--text-feedback-critical, var(--status-danger, #f23f43))",
            fontSize: "0.75rem",
            marginTop: 2
        }}>
            🗑 Deleted at {new Date(entry.deletedAt).toLocaleTimeString()}
        </div>
    );
}

const SafeDeletedAccessory = ErrorBoundary.wrap(DeletedAccessory, { noop: true });

// ---- plugin ----------------------------------------------------------------

export default definePlugin({
    name: "DeletedMessageLogger",
    description: "Keeps deleted messages visible locally in red text and logs them for this session (/deletedlog).",
    authors: [{ name: "rain", id: 0n }],
    settings,

    renderMessageAccessory: props => <SafeDeletedAccessory {...props} />,

    commands: [
        {
            name: "deletedlog",
            description: "Show messages deleted in this channel during this session (only visible to you)",
            inputType: ApplicationCommandInputType.BUILT_IN,
            execute: (_args, ctx) => {
                try {
                    const entries = [...deleted.values()]
                        .filter(e => e.channelId === ctx.channel.id)
                        .slice(-15);

                    const content = entries.length
                        ? entries.map(e =>
                            `**${e.authorName}** · ${new Date(e.deletedAt).toLocaleTimeString()}\n` +
                            `> ${(e.content || "*(no text)*").slice(0, 300).replace(/\n/g, "\n> ")}` +
                            (e.attachments ? `\n> 📎 ${e.attachments} attachment(s)` : "")
                        ).join("\n")
                        : "No deleted messages logged in this channel yet.";

                    sendBotMessage(ctx.channel.id, { content }); // local-only ephemeral message
                } catch (e) {
                    logger.error("deletedlog command failed", e);
                }
            }
        }
    ],

    start() {
        try {
            const dispatcher = FluxDispatcher as any;
            if (typeof dispatcher.addInterceptor !== "function") {
                logger.warn("FluxDispatcher.addInterceptor not found — plugin is inactive on this Discord build.");
                return;
            }
            dispatcher.addInterceptor(interceptor);
        } catch (e) {
            logger.error("Failed to start", e);
        }
    },

    stop() {
        try {
            const list: unknown[] | undefined = (FluxDispatcher as any)._interceptors;
            const idx = list?.indexOf(interceptor) ?? -1;
            if (idx !== -1) list!.splice(idx, 1);
        } catch (e) {
            logger.error("Failed to remove interceptor", e);
        }
        deleted.clear();
        listeners.clear();
        document.getElementById(STYLE_ID)?.remove();
    }
});
