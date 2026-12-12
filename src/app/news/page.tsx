import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { NewsFeedModule } from "@/components/features/NewsFeedModule";

export default function PublicNewsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8">
        <NewsFeedModule allowPublish />
      </main>
      <PublicFooter />
    </div>
  );
}

