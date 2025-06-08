
// This page at /src/app/(app)/page.tsx is generally superseded by /src/app/page.tsx for the main home feed.
// It can serve as a root for the (app) group if specific content is needed here,
// or as a redirect/placeholder.

export default function AppGroupRootPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-128px)] p-4 text-center">
      <h1 className="text-2xl font-semibold text-primary mb-3">
        Application Area
      </h1>
      <p className="text-lg text-muted-foreground max-w-md">
        This is a general landing page within the main application group.
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        The primary home feed and public content can be found at the site root (`/`).
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        Other application features like Chat, Profile, and Upload are typically accessed via navigation.
      </p>
    </div>
  );
}
