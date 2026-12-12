import { Suspense } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { MessagingModule } from "@/components/features/MessagingModule";

export default async function PublicMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="p-8 text-sm">Loading messages...</div>}>
          <MessagingModule initialConvoId={sp.c} />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}

