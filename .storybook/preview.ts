import type { Preview } from "@storybook/web-components-vite";
import { MINIMAL_VIEWPORTS } from "storybook/viewport";
import { registerStoryEventLog } from "../src/components/story-event-log/register";
import { registerGameControllerElements } from "../src/register";
import { GC_STORY_VIEWPORTS } from "../src/storybook/gc-viewports";

registerGameControllerElements();
registerStoryEventLog();

const preview = {
  parameters: {
    layout: "fullscreen",
    docs: {
      toc: true,
    },
    viewport: {
      options: {
        ...MINIMAL_VIEWPORTS,
        ...GC_STORY_VIEWPORTS,
      },
    },
  },
} satisfies Preview;

export default preview;
