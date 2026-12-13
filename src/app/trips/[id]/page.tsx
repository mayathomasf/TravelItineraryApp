import { Suspense } from "react";
import { getTripBundle } from "@/lib/queries";
import { Planner } from "@/components/planner/Planner";

export default function TripPage(props: PageProps<"/trips/[id]">) {
  return (
    <Suspense fallback={<PlannerSkeleton />}>
      <TripLoader params={props.params} />
    </Suspense>
  );
}

async function TripLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { bundle, userId } = await getTripBundle(id);
  return <Planner key={bundle.trip.id} initial={bundle} userId={userId} />;
}

function PlannerSkeleton() {
  return (
    <div className="min-h-screen animate-pulse">
      <div className="h-14 border-b border-black/5 bg-white/60" />
      <div className="h-[340px] bg-black/[0.06]" />
      <div className="mx-auto grid max-w-[1400px] gap-8 px-6 pt-8 lg:grid-cols-[1fr_44%]">
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-3xl bg-black/[0.05]" />
          ))}
        </div>
        <div className="hidden h-[60vh] rounded-3xl bg-black/[0.05] lg:block" />
      </div>
    </div>
  );
}
