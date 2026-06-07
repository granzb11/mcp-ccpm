"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import type { Restaurant } from "@prisma/client";
import { PRICE_LABELS, PAIRING_LABELS } from "@/lib/types";
import { deleteRestaurant } from "@/actions/restaurant";
import { RestaurantForm } from "./RestaurantForm";
import { FilterBar } from "./FilterBar";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

type SortKey = "name" | "city" | "stars" | "dateVisited" | "rating" | "price";

export function RestaurantTable() {
  const [sort, setSort] = useState<SortKey>("dateVisited");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [filters, setFilters] = useState({ stars: "", country: "", cuisine: "" });
  const [editing, setEditing] = useState<Restaurant | null | "new">(null);

  const params = new URLSearchParams();
  if (filters.stars) params.set("stars", filters.stars);
  if (filters.country) params.set("country", filters.country);
  if (filters.cuisine) params.set("cuisine", filters.cuisine);
  params.set("sort", sort);
  params.set("order", order);

  const { data: restaurants = [], mutate } = useSWR<Restaurant[]>(
    `/api/restaurants?${params}`,
    fetcher
  );

  const handleSort = (key: SortKey) => {
    if (sort === key) {
      setOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSort(key);
      setOrder("desc");
    }
  };

  const handleDelete = useCallback(
    async (id: number) => {
      if (!confirm("Delete this restaurant?")) return;
      await deleteRestaurant(id);
      mutate();
    },
    [mutate]
  );

  const th = "px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-900 select-none whitespace-nowrap";
  const td = "px-3 py-2 text-sm text-gray-700 whitespace-nowrap";

  const SortIcon = ({ key }: { key: SortKey }) =>
    sort === key ? (order === "asc" ? " ▲" : " ▼") : "";

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Restaurants</h1>
        <button
          onClick={() => setEditing("new")}
          className="px-4 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700"
        >
          + Add Restaurant
        </button>
      </div>

      <FilterBar value={filters} onChange={setFilters} />

      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm bg-white mt-4">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className={th} onClick={() => handleSort("name")}>
                Name{SortIcon({ key: "name" })}
              </th>
              <th className={th} onClick={() => handleSort("city")}>
                City{SortIcon({ key: "city" })}
              </th>
              <th className={th} onClick={() => handleSort("stars")}>
                Stars{SortIcon({ key: "stars" })}
              </th>
              <th className={`${th} hidden md:table-cell`}>Cuisine</th>
              <th className={th} onClick={() => handleSort("dateVisited")}>
                Visited{SortIcon({ key: "dateVisited" })}
              </th>
              <th className={th} onClick={() => handleSort("rating")}>
                Rating{SortIcon({ key: "rating" })}
              </th>
              <th className={`${th} hidden lg:table-cell`} onClick={() => handleSort("price")}>
                Price{SortIcon({ key: "price" })}
              </th>
              <th className={`${th} hidden lg:table-cell`}>Pairing</th>
              <th className={`${th} hidden lg:table-cell`}>Go Back</th>
              <th className={th}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {restaurants.length === 0 && (
              <tr>
                <td colSpan={10} className="px-3 py-8 text-center text-sm text-gray-400">
                  No restaurants yet. Add one or import your Excel file.
                </td>
              </tr>
            )}
            {restaurants.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className={`${td} font-medium`}>
                  {r.photoLink ? (
                    <a href={r.photoLink} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline">
                      {r.name}
                    </a>
                  ) : r.name}
                </td>
                <td className={td}>{r.city}, {r.country}</td>
                <td className={td}>
                  <span className={r.stars === 3 ? "text-red-600" : r.stars === 2 ? "text-orange-500" : "text-yellow-500"}>
                    {"★".repeat(r.stars)}
                  </span>
                </td>
                <td className={`${td} hidden md:table-cell`}>{r.cuisine}</td>
                <td className={td}>{new Date(r.dateVisited).toLocaleDateString()}</td>
                <td className={td}>{r.rating.toFixed(1)}</td>
                <td className={`${td} hidden lg:table-cell`}>{PRICE_LABELS[r.price]}</td>
                <td className={`${td} hidden lg:table-cell`}>
                  {PAIRING_LABELS[r.pairingType]}
                  {r.pairingPrice != null && ` ($${r.pairingPrice})`}
                </td>
                <td className={`${td} hidden lg:table-cell`}>{r.goBack ? "✓" : "—"}</td>
                <td className={td}>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditing(r)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-lg font-semibold mb-4">
              {editing === "new" ? "Add Restaurant" : "Edit Restaurant"}
            </h2>
            <RestaurantForm
              initial={editing === "new" ? undefined : editing}
              onDone={() => {
                setEditing(null);
                mutate();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
