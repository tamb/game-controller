import { defineOnce } from "../../lib/r2wc-element";
import { SbEventLogElement } from "./story-event-log";

/** Registers the Storybook event-log element. Safe to call more than once. */
export function registerStoryEventLog(): void {
  defineOnce("sb-event-log", SbEventLogElement);
}

registerStoryEventLog();
