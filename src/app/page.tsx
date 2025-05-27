// This file should be intentionally empty or removed if src/app/(app)/page.tsx
// is intended to be the true root page for guest viewing and after login.
// An empty component here ensures that Next.js routing will fall through
// to src/app/(app)/page.tsx for the '/' path due to the (app) route group.

export default function RootPage() {
  // Intentionally empty. The actual home page content is served by src/app/(app)/page.tsx.
  return null;
}
