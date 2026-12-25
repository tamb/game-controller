/** HTML / custom-element entry. Registers tags as a side effect. */
import { registerGameControllerElements } from "./register";

registerGameControllerElements();

export * from "./public-api";
export { default } from "./public-api";
export { registerGameControllerElements };
