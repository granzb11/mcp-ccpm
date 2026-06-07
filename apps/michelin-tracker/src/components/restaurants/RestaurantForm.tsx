"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  RestaurantSchema,
  PriceLevelValues,
  PairingTypeValues,
  PRICE_LABELS,
  PAIRING_LABELS,
} from "@/lib/types";
import type { Restaurant } from "@prisma/client";
import { createRestaurant, updateRestaurant } from "@/actions/restaurant";
import { useTransition } from "react";

// The form uses string inputs (from HTML inputs), so we use z.input for the form values
type FormValues = z.input<typeof RestaurantSchema>;
type FormOutput = z.output<typeof RestaurantSchema>;

interface Props {
  initial?: Restaurant;
  onDone: () => void;
}

function fmt(d: Date | string) {
  const date = d instanceof Date ? d : new Date(d);
  return date.toISOString().split("T")[0];
}

export function RestaurantForm({ initial, onDone }: Props) {
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues, unknown, FormOutput>({
    resolver: zodResolver(RestaurantSchema),
    defaultValues: initial
      ? {
          name: initial.name,
          city: initial.city,
          country: initial.country,
          stars: String(initial.stars) as unknown as number,
          cuisine: initial.cuisine,
          dateVisited: fmt(initial.dateVisited),
          rating: String(initial.rating) as unknown as number,
          price: initial.price,
          pairingType: initial.pairingType,
          pairingPrice: initial.pairingPrice != null
            ? String(initial.pairingPrice) as unknown as number
            : undefined,
          highlightDish: initial.highlightDish ?? "",
          notes: initial.notes ?? "",
          goBack: initial.goBack,
          photoLink: initial.photoLink ?? "",
        }
      : { pairingType: "NONE", stars: "1" as unknown as number, goBack: false },
  });

  const onSubmit = (data: FormOutput) => {
    startTransition(async () => {
      if (initial) {
        await updateRestaurant(initial.id, data);
      } else {
        await createRestaurant(data);
      }
      onDone();
    });
  };

  const field =
    "block w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400";
  const errCls = "text-xs text-red-500 mt-0.5";
  const labelCls = "block text-xs font-medium text-gray-700 mb-1";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-2 gap-x-4 gap-y-3"
    >
      <div className="col-span-2">
        <label className={labelCls}>Restaurant Name *</label>
        <input {...register("name")} className={field} />
        {errors.name && <p className={errCls}>{errors.name.message}</p>}
      </div>
      <div>
        <label className={labelCls}>City *</label>
        <input {...register("city")} className={field} />
        {errors.city && <p className={errCls}>{errors.city.message}</p>}
      </div>
      <div>
        <label className={labelCls}>Country *</label>
        <input {...register("country")} className={field} />
        {errors.country && <p className={errCls}>{errors.country.message}</p>}
      </div>
      <div>
        <label className={labelCls}>Michelin Stars *</label>
        <select {...register("stars")} className={field}>
          {[1, 2, 3].map((s) => (
            <option key={s} value={s}>
              {"★".repeat(s)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelCls}>Cuisine *</label>
        <input {...register("cuisine")} className={field} />
        {errors.cuisine && <p className={errCls}>{errors.cuisine.message}</p>}
      </div>
      <div>
        <label className={labelCls}>Date Visited *</label>
        <input type="date" {...register("dateVisited")} className={field} />
      </div>
      <div>
        <label className={labelCls}>Rating (1–10) *</label>
        <input
          type="number"
          step="0.1"
          min="1"
          max="10"
          {...register("rating")}
          className={field}
        />
        {errors.rating && <p className={errCls}>{errors.rating.message}</p>}
      </div>
      <div>
        <label className={labelCls}>Price Level *</label>
        <select {...register("price")} className={field}>
          {PriceLevelValues.map((p) => (
            <option key={p} value={p}>
              {PRICE_LABELS[p]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelCls}>Pairing Type</label>
        <select {...register("pairingType")} className={field}>
          {PairingTypeValues.map((p) => (
            <option key={p} value={p}>
              {PAIRING_LABELS[p]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelCls}>Pairing Price ($)</label>
        <input
          type="number"
          step="0.01"
          {...register("pairingPrice")}
          className={field}
          placeholder="Optional"
        />
      </div>
      <div className="col-span-2">
        <label className={labelCls}>Highlight Dish</label>
        <input
          {...register("highlightDish")}
          className={field}
          placeholder="Optional"
        />
      </div>
      <div className="col-span-2">
        <label className={labelCls}>Notes</label>
        <textarea
          {...register("notes")}
          rows={3}
          className={field}
          placeholder="Optional"
        />
      </div>
      <div className="col-span-2">
        <label className={labelCls}>Photo Link</label>
        <input
          {...register("photoLink")}
          className={field}
          placeholder="https://..."
        />
        {errors.photoLink && <p className={errCls}>{errors.photoLink.message}</p>}
      </div>
      <div className="col-span-2 flex items-center gap-2">
        <input
          type="checkbox"
          id="goBack"
          {...register("goBack")}
          className="rounded"
        />
        <label htmlFor="goBack" className="text-sm text-gray-700">
          Would go back?
        </label>
      </div>
      <div className="col-span-2 flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onDone}
          className="px-4 py-2 text-sm rounded-md border border-gray-300 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 text-sm rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
        >
          {pending ? "Saving…" : initial ? "Update" : "Add Restaurant"}
        </button>
      </div>
    </form>
  );
}
