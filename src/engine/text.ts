/** Makes text safe to put inside HTML. Always use it on anything the player typed. */
export const escapeHtml = (text: unknown) =>
  String(text).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
