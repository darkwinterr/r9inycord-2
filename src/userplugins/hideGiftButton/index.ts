/*
 * HideGiftButton — Vencord userplugin
 * Hides the Nitro "Send a gift" button in the chat input bar.
 *
 * Why CSS and not a `patches` regex? The gift button lives in a heavily minified
 * module whose shape changes often; a regex against it breaks silently every few
 * Discord updates. A scoped stylesheet keyed on the button's accessible label is
 * far more stable, involves no MutationObserver, and can never crash the client.
 * 100% client-side: only adds/removes a local <style> element.
 */

import { definePluginSettings } from "@api/Settings";
import { Logger } from "@utils/Logger";
import definePlugin, { OptionType } from "@utils/types";

const logger = new Logger("HideGiftButton");
const STYLE_ID = "vc-hide-gift-button-style";

const settings = definePluginSettings({
    labels: {
        type: OptionType.STRING,
        description: "Comma-separated aria-labels of the gift button (add your language's label if Discord isn't in English)",
        default: "Send a gift",
        onChange: () => applyStyle()
    }
});

function cssEscapeAttr(value: string) {
    return value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"");
}

function buildCss(): string {
    const labels = (settings.store.labels ?? "")
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)
        .map(cssEscapeAttr);

    if (!labels.length) return "";

    const selectors = labels.flatMap(l => [
        // the button itself
        `[class*="buttons"] button[aria-label="${l}"]`,
        // its wrapper, so no empty gap is left in the button row
        `[class*="buttons"] > div:has(> button[aria-label="${l}"])`,
        `[class*="buttons"] > div:has(> div > button[aria-label="${l}"])`
    ]);

    return `${selectors.join(",\n")} { display: none !important; }`;
}

function applyStyle() {
    try {
        let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
        if (!el) {
            el = document.createElement("style");
            el.id = STYLE_ID;
            document.head.appendChild(el);
        }
        el.textContent = buildCss();
    } catch (e) {
        logger.error("Failed to apply style", e);
    }
}

function removeStyle() {
    try {
        document.getElementById(STYLE_ID)?.remove();
    } catch (e) {
        logger.error("Failed to remove style", e);
    }
}

export default definePlugin({
    name: "HideGiftButton",
    description: "Hides the Nitro gift button in the chat input bar.",
    authors: [{ name: "rain", id: 0n }],
    settings,

    start: applyStyle,
    stop: removeStyle
});
