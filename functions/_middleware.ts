interface MiddlewareContext {
  request: Request;
  next: () => Promise<Response>;
}

/**
 * Optional canonical domain redirect example.
 * Replace these hostnames with your own domain before deploying.
 */
const CANONICAL_HOST = 'example.com';
const REDIRECT_HOSTS = new Set(['www.example.com', 'your-project.pages.dev']);

export async function onRequest(context: MiddlewareContext): Promise<Response> {
  const url = new URL(context.request.url);
  if (REDIRECT_HOSTS.has(url.hostname)) {
    url.hostname = CANONICAL_HOST;
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
