import { RoleDashboardGuard } from "@/components/RoleDashboardGuard";
import { EventsModule } from "@/components/features/EventsModule";

export const dynamic = "force-dynamic";

export default function EmployerEventsPage() {
  return (
    <RoleDashboardGuard requiredRole="EMPLOYER" subtitle="Healthcare Events & Job Fairs">
      <EventsModule allowCreate />
    </RoleDashboardGuard>
  );
}

