import { RoleDashboardGuard } from "@/components/RoleDashboardGuard";
import { NewsFeedModule } from "@/components/features/NewsFeedModule";

export const dynamic = "force-dynamic";

export default function JobSeekerNewsPage() {
  return (
    <RoleDashboardGuard requiredRole="JOB_SEEKER" subtitle="Healthcare News Feed">
      <NewsFeedModule allowPublish />
    </RoleDashboardGuard>
  );
}

