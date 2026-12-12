import { RoleDashboardGuard } from "@/components/RoleDashboardGuard";
import { EventsModule } from "@/components/features/EventsModule";

export const dynamic = "force-dynamic";

export default function JobSeekerEventsPage() {
  return (
    <RoleDashboardGuard requiredRole="JOB_SEEKER" subtitle="Events & CME Courses">
      <EventsModule allowCreate />
    </RoleDashboardGuard>
  );
}

