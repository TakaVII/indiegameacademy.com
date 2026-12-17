// Serves a brand image embedded as base64 in its endpoint file.
//
// Why not public/brand/? These images were added through the GitHub
// connector, which can only push UTF-8 text, not binary files. Embedding
// them here keeps the site working end to end. To clean up later: save the
// image as the matching file under public/brand/ and delete the endpoint
// in src/pages/brand/ (the URL stays the same).
export function brandImage(base64: string, contentType: string): Response {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return new Response(bytes, { headers: { "Content-Type": contentType } });
}
