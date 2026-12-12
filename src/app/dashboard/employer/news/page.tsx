import { RoleDashboardGuard } from "@/components/RoleDashboardGuard";
import { NewsFeedModule } from "@/components/features/NewsFeedModule";

export const dynamic = "force-dynamic";

export default function EmployerNewsPage() {
  return (
    <RoleDashboardGuard requiredRole="EMPLOYER" subtitle="Hospital News & Updates">
      <NewsFeedModule allowPublish />
    </RoleDashboardGuard>
  );
}

