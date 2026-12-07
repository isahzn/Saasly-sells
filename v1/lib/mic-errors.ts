export function micErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";

  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Microphone access was blocked. Allow it in the browser's site settings, then check the input again.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "That input is not available. Pick another device and check again.";
  }
  if (name === "NotReadableError" || name === "AbortError") {
    return "The input is busy in another app. Close that app, then check the input again.";
  }

  return error instanceof Error ? error.message : "Could not open that input.";
}
