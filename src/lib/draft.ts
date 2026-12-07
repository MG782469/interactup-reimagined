export type DraftInput = {
  purpose: "brand" | "club";
  programme: string;
  senderName: string;
  idea: string;
};

/** The enquiry text a brand or club sends to InteractUp. Needs a sender, a programme, a contribution and a request. */
export function composeDraft({ purpose, programme, senderName, idea }: DraftInput): string {
  // No made-up fallback name: a placeholder blocks sending until the real name is filled in.
  const who = senderName.trim() || (purpose === "brand" ? "(add your brand name)" : "(add your club name)");
  const intro =
    purpose === "brand"
      ? `Hi InteractUp team, I'm writing on behalf of ${who}.`
      : `Hi InteractUp team, I'm writing from ${who}.`;
  return [
    intro,
    `We'd like to work with you on the ${programme}.`,
    `What we could contribute: ${idea.trim() || "(add your idea)"}.`,
    `Could we set up a short call to discuss the format and dates?`,
  ].join("\n");
}

export function draftIsComplete(text: string, programme: string): boolean {
  const contribution = /contribute:[ \t]*([^\n]*)/.exec(text)?.[1].trim() ?? "";
  const hasContribution = contribution.length > 3 && !contribution.startsWith("(add");
  const noPlaceholders = !/\(add [^)]*\)/.test(text);
  return text.includes(programme) && hasContribution && noPlaceholders && /\?/.test(text);
}
