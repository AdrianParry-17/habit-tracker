import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Basic in-memory rate limiter map
// Note: In serverless/edge environments, this state is localized per isolate/lambda. 
// For a standard Next.js deployment or simple client-heavy app, this provides an adequate basic shield.
const rateLimitMap = new Map<string, { count: number; timestamp: number }>();

export function middleware(request: NextRequest) {
  // Extract the IP address from the request
  const ip = request.headers.get('x-forwarded-for') ?? '127.0.0.1';
  
  // Rate limit configuration: 50 requests per minute per IP
  const limit = 50; 
  const windowMs = 60 * 1000; 
  const now = Date.now();
  
  let record = rateLimitMap.get(ip);
  
  // If no record exists or the time window has passed, reset
  if (!record || now - record.timestamp > windowMs) {
    record = { count: 1, timestamp: now };
  } else {
    // Increment the request count
    record.count++;
  }
  
  rateLimitMap.set(ip, record);
  
  // Check if the user has exceeded the limit
  if (record.count > limit) {
    return new NextResponse(
      JSON.stringify({ 
        error: 'Too Many Requests', 
        message: 'Rate limit exceeded. Please try again later.' 
      }),
      {
        status: 429,
        headers: {
          'Retry-After': '60',
          'Content-Type': 'application/json'
        }
      }
    );
  }
  
  return NextResponse.next();
}

// Configure which routes the middleware should protect
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files, CSS, JS)
     * - _next/image (image optimization)
     * - favicon.ico (favicon)
     * - public files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
