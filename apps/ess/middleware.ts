import { NextResponse } from 'next/server';

export function middleware(request: Request) {
  const response = NextResponse.next();

  // Allow SP‑MIS origin and pre‑flight checks
  response.headers.set('Access-Control-Allow-Origin', 'http://localhost:3000');
  response.headers.set(
    'Access-Control-Allow-Methods',
    'GET, POST, PATCH, DELETE, OPTIONS'
  );
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type');

  // Handle OPTIONS (preflight) requests quickly
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 204,
      headers: response.headers,
    });
  }

  return response;
}

// Apply middleware to all API routes
export const config = {
  matcher: '/api/:path*',
};
