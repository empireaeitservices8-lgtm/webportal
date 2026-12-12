import { Suspense } from "react";
import { RoleDashboardGuard } from "@/components/RoleDashboardGuard";
import { MessagingModule } from "@/components/features/MessagingModule";

export const dynamic = "force-dynamic";

export default async function JobSeekerMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const sp = await searchParams;
  return (
    <RoleDashboardGuard requiredRole="JOB_SEEKER" subtitle="Messages & Interviews">
      <Suspense fallback={<div className="text-sm">Loading messages...</div>}>
        <MessagingModule initialConvoId={sp.c} />
      </Suspense>
    </RoleDashboardGuard>
  );
}

