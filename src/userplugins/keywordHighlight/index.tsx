/*
 * KeywordHighlight — Vencord userplugin
 * Highlights any message that contains one of your keywords and adds a small
 * "matched" badge under it.
 *
 * 100% client-side: reads message content that is already rendered and injects
 * a local stylesheet. Nothing is sent anywhere.
 */

import { definePluginSettings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { Logger } from "@utils/Logger";
import definePlugin, { OptionType } from "@utils/types";
import { React, UserStore } from "@webpack/common";

const logger = new Logger("KeywordHighlight");
const STYLE_ID = "vc-keyword-highlight-style";
const DEFAULT_COLOR = "#f0b232";

const settings = definePluginSettings({
    keywords: {
        type: OptionType.STRING,
        description: "Comma-separated keywords (e.g. rain, release, /bug\\s?fix/ when regex mode is on)",
        default: ""
    },
    useRegex: {
        type: OptionType.BOOLEAN,
        description: "Treat each keyword as a regular expression",
        default: false
    },
    wholeWord: {
        type: OptionType.BOOLEAN,
        description: "Match whole words only (ignored in regex mode)",
        default: true
    },
    caseSensitive: {
        type: OptionType.BOOLEAN,
        description: "Case-sensitive matching",
        default: false
    },
    ignoreSelf: {
        type: OptionType.BOOLEAN,
        description: "Don't highlight your own messages",
        default: true
    },
    color: {
        type: OptionType.STRING,
        description: "Highlight color (any CSS color, e.g. #f0b232)",
        default: DEFAULT_COLOR,
        onChange: () => scheduleRebuild()
    },
    showBadge: {
        type: OptionType.BOOLEAN,
        description: "Show which keyword matched under the message",
        default: true
    }
});

// ---- matching --------------------------------------------------------------

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

let cachedKey = "";
let cachedMatchers: RegExp[] = [];

function getMatchers(): RegExp[] {
    const { keywords, useRegex, wholeWord, caseSensitive } = settings.store;
    const key = `${keywords}|${useRegex}|${wholeWord}|${caseSensitive}`;
    if (key === cachedKey) return cachedMatchers;

    const flags = caseSensitive ? "" : "i";
    cachedMatchers = (keywords ?? "")
        .split(",")
        .map(k => k.trim())
        .filter(Boolean)
        .flatMap(k => {
            try {
                if (useRegex) {
                    const m = k.match(/^\/(.+)\/([a-z]*)$/);
                    return [m ? new RegExp(m[1], m[2] || flags) : new RegExp(k, flags)];
                }
                const body = escapeRegex(k);
                return [new RegExp(wholeWord ? `(?<![\\p{L}\\p{N}_])${body}(?![\\p{L}\\p{N}_])` : body, flags + "u")];
            } catch (e) {
                logger.warn(`Invalid keyword pattern skipped: ${k}`, e);
                return [];
            }
        });
    cachedKey = key;
    return cachedMatchers;
}

function findMatch(content: string): string | null {
    if (!content) return null;
    for (const re of getMatchers()) {
        re.lastIndex = 0;
        const m = re.exec(content);
        if (m) return m[0];
    }
    return null;
}

// ---- styling ---------------------------------------------------------------

const highlighted = new Map<string, string>(); // messageId -> channelId
const isSnowflake = (v: unknown): v is string => typeof v === "string" && /^\d{15,25}$/.test(v);

function safeColor(): string {
    const c = (settings.store.color ?? "").trim();
    try {
        return c && CSS.supports("color", c) ? c : DEFAULT_COLOR;
    } catch {
        return DEFAULT_COLOR;
    }
}

let rebuildQueued = false;
function scheduleRebuild() {
    if (rebuildQueued) return;
    rebuildQueued = true;
    queueMicrotask(() => {
        rebuildQueued = false;
        try {
            let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
            if (!el) {
                el = document.createElement("style");
                el.id = STYLE_ID;
                document.head.appendChild(el);
            }
            const selectors = [...highlighted]
                .filter(([m, c]) => isSnowflake(m) && isSnowflake(c))
                .map(([m, c]) => `li[id="chat-messages-${c}-${m}"]`);

            const color = safeColor();
            el.textContent = selectors.length
                ? `${selectors.join(",\n")} {
    background: color-mix(in srgb, ${color} 14%, transparent) !important;
    box-shadow: inset 3px 0 0 ${color};
}`
                : "";
        } catch (e) {
            logger.error("Failed to rebuild style", e);
        }
    });
}

// ---- UI --------------------------------------------------------------------

interface MinimalMessage {
    id: string;
    channel_id: string;
    content?: string;
    author?: { id?: string; };
}

function HighlightAccessory(props: Record<string, any>) {
    const message: MinimalMessage = props.message;
    const s = settings.use(["keywords", "useRegex", "wholeWord", "caseSensitive", "ignoreSelf", "showBadge"]);

    const match = React.useMemo(() => {
        try {
            if (s.ignoreSelf && message?.author?.id === UserStore.getCurrentUser()?.id) return null;
            return findMatch(message?.content ?? "");
        } catch (e) {
            logger.error("Match failed", e);
            return null;
        }
    }, [message?.id, message?.content, s.keywords, s.useRegex, s.wholeWord, s.caseSensitive, s.ignoreSelf]);

    React.useEffect(() => {
        if (!match || !message?.id) return;
        highlighted.set(message.id, message.channel_id);
        scheduleRebuild();
        return () => {
            highlighted.delete(message.id);
            scheduleRebuild();
        };
    }, [match, message?.id, message?.channel_id]);

    if (!match || !s.showBadge) return null;

    return (
        <div style={{ fontSize: "0.75rem", marginTop: 2, color: safeColor() }}>
            🔔 Matched “{match.length > 40 ? match.slice(0, 40) + "…" : match}”
        </div>
    );
}

const SafeHighlightAccessory = ErrorBoundary.wrap(HighlightAccessory, { noop: true });

// ---- plugin ----------------------------------------------------------------

export default definePlugin({
    name: "KeywordHighlight",
    description: "Highlights messages that contain your custom keywords.",
    authors: [{ name: "rain", id: 0n }],
    settings,

    renderMessageAccessory: props => <SafeHighlightAccessory {...props} />,

    start() {
        scheduleRebuild();
    },

    stop() {
        highlighted.clear();
        cachedKey = "";
        try {
            document.getElementById(STYLE_ID)?.remove();
        } catch (e) {
            logger.error("Failed to remove style", e);
        }
    }
});
