/*
 * Raincord — your own Vencord userplugin.
 * Logs incoming messages to the DevTools console (Ctrl+Shift+I).
 * 100% client-side: only reads events already arriving in your client.
 */

import { definePluginSettings } from "@api/Settings";
import { Logger } from "@utils/Logger";
import definePlugin, { OptionType } from "@utils/types";

const logger = new Logger("Raincord");

const settings = definePluginSettings({
    greeting: {
        type: OptionType.STRING,
        description: "What to log when a message arrives",
        default: "Raincord: new message!"
    }
});

export default definePlugin({
    name: "Raincord",
    description: "Raincord: my own plugin",
    authors: [{ name: "rain", id: 0n }],
    settings,

    start() {
        logger.info("Plugin started");
    },

    stop() {
        logger.info("Plugin stopped");
    },

    flux: {
        MESSAGE_CREATE({ message }: { message: { content?: string; }; }) {
            try {
                logger.info(settings.store.greeting, message?.content);
            } catch (e) {
                logger.error(e);
            }
        }
    }
});
