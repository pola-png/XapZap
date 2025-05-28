
// This page is no longer the primary home feed.
// The content has been moved to /src/app/page.tsx
// This file can be removed or kept as a placeholder if the (app) group serves other root-level purposes.
export default function AppRootPage_DEPRECATED() {
  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold">App Group Page</h1>
      <p className="text-muted-foreground">
        The main home feed is now at the application root (`/`). 
        This page (`/src/app/(app)/page.tsx`) is likely no longer directly used for the home feed.
      </p>
      <p className="mt-4">Other routes within the (app) group like /chat, /profile will still use the (app) layout.</p>
    </div>
  );
}
