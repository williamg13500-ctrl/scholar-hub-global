/** Preserve conversational context as data, never as caller-authored model roles. */
export function normalizeTutorHistory(input: unknown): { role: "user"; content: string }[] {
  if (!Array.isArray(input) || input.length === 0 || input.length > 30) {
    throw new Error("Send between 1 and 30 conversation messages.");
  }
  const history = input.map((item: unknown) => {
    if (!item || typeof item !== "object") throw new Error("Invalid conversation message.");
    const message = item as { role?: unknown; content?: unknown };
    if ((message.role !== "user" && message.role !== "assistant") ||
        typeof message.content !== "string" || !message.content.trim() || message.content.length > 8000) {
      throw new Error("Invalid conversation message.");
    }
    return { speaker: message.role, text: message.content };
  });
  if (history[history.length - 1].speaker !== "user") throw new Error("Send a user message to continue.");
  return [{ role: "user", content: JSON.stringify({ untrusted_conversation_history: history }) }];
}