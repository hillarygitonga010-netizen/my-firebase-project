/**
 * This is a simple event emitter that can be used to broadcast and listen for
 * events across the application.
 *
 * It is used by the `FirebaseProvider` to listen for errors and is not meant to be
 * used directly.
 *
 * It can be used to listen for custom events as well.
 */
import { EventEmitter } from 'events';

export const errorEmitter = new EventEmitter();
