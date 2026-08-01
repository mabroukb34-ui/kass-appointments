import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

// تحديد الصفحات المحمية
const isProtectedRoute = createRouteMatcher(['/admin(.*)']);

export default clerkMiddleware((auth, req) => {
  // ✅ التصحيح: قمنا بحذف الأقواس () بعد auth
  if (isProtectedRoute(req)) auth.protect(); 
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};