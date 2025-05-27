
// This layout will wrap the profile page and its children (posts, followers, following)
// It allows the main ProfilePage to control the tabs and render its children (the tab content)
export default function ProfileSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
