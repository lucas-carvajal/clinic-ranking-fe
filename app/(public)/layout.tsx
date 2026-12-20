import { AppSiteHeader } from "@/components/layout/app-site-header";

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex flex-1 flex-col">
      <AppSiteHeader />
      {children}
    </div>
  );
}
