import { getPrisma } from "@/lib/db";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";

export const dynamic = "force-dynamic";

async function getStats() {
  const prisma = getPrisma();
  const [
    total,
    starGroups,
    ratingAgg,
    pairingAgg,
    wouldReturn,
    pairingTypeGroups,
  ] = await Promise.all([
    prisma.restaurant.count(),
    prisma.restaurant.groupBy({ by: ["stars"], _count: { _all: true } }),
    prisma.restaurant.aggregate({ _avg: { rating: true } }),
    prisma.restaurant.aggregate({
      _avg: { pairingPrice: true },
      _sum: { pairingPrice: true },
      where: { pairingPrice: { not: null } },
    }),
    prisma.restaurant.count({ where: { goBack: true } }),
    prisma.restaurant.groupBy({ by: ["pairingType"], _count: { _all: true } }),
  ]);

  const byStars: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
  for (const g of starGroups) byStars[g.stars] = g._count._all;

  const byPairing: Record<string, number> = {
    WINE_PAIRING: 0,
    RESERVED_WINE_PAIRING: 0,
    BEVERAGE_PAIRING: 0,
    NONE: 0,
  };
  for (const g of pairingTypeGroups) byPairing[g.pairingType] = g._count._all;

  return {
    total,
    byStars,
    avgRating: ratingAgg._avg.rating ?? 0,
    avgPairingPrice: pairingAgg._avg.pairingPrice ?? 0,
    totalPairingSpend: pairingAgg._sum.pairingPrice ?? 0,
    wouldReturn,
    byPairing,
  };
}

export default async function DashboardPage() {
  const stats = await getStats();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <DashboardGrid stats={stats} />
    </div>
  );
}
