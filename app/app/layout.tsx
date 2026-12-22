import { ViewTransition } from "react";
import { AppSiteHeader } from "@/components/layout/app-site-header";
import { ReviewsPagerProvider } from "@/lib/domains/reviews/pager/reviews-pager-context";

export default function AppAreaLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ReviewsPagerProvider>
      <div className="flex flex-1 flex-col">
        <AppSiteHeader />
        <ViewTransition
          default="none"
          update={{ "header-nav": "header-content", default: "none" }}
        >
          <div className="flex flex-1 flex-col">{children}</div>
        </ViewTransition>
      </div>
    </ReviewsPagerProvider>
  );
}
