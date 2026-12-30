/** Makes text safe to put inside HTML. Always use it on anything the player typed. */
export const escapeHtml = (text: unknown) =>
  String(text).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

/**
 * Phones like to make typed text pretty: “word” and —verify. A terminal does not understand that,
 * so this turns it back into "word" and --verify.
 */
export const plainQuotes = (text: string) =>
  text.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'").replace(/—/g, '--');
