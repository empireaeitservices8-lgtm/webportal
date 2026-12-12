import { RoleDashboardGuard } from "@/components/RoleDashboardGuard";
import { NetworkModule } from "@/components/features/NetworkModule";

export const dynamic = "force-dynamic";

export default function JobSeekerNetworkPage() {
  return (
    <RoleDashboardGuard requiredRole="JOB_SEEKER" subtitle="My Healthcare Network">
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E]">My Network</h1>
          <p className="text-sm text-[#77827C]">
            Connect with doctors, nurses, pharmacists, and join specialty clinical groups.
          </p>
        </div>
        <NetworkModule />
      </div>
    </RoleDashboardGuard>
  );
}

