"use client";

import { updateRequestStatus } from "@/app/actions/admin";
import { useActionState, useState } from "react";

const initialState = { status: "idle" as const, message: "" };

export default function RequestStatusForm({
  id,
  status,
  statuses,
}: {
  id: number;
  status: string;
  statuses: Record<string, { label: string }>;
}) {
  const [result, formAction, pending] = useActionState(
    updateRequestStatus,
    initialState
  );
  const [changed, setChanged] = useState(false);
  const saved = result.status === "success" && !changed;

  return (
    <form
      action={formAction}
      onSubmit={() => setChanged(false)}
      className="mt-2 flex flex-wrap gap-2"
    >
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        defaultValue={status}
        onChange={() => setChanged(true)}
        className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white p-2"
      >
        {Object.entries(statuses).map(([value, item]) => (
          <option key={value} value={value}>
            {item.label}
          </option>
        ))}
      </select>
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className={`rounded-lg px-4 font-semibold text-white transition-colors disabled:cursor-wait disabled:opacity-70 ${
          saved ? "bg-green-700" : "bg-teal-700"
        }`}
      >
        {pending ? "Po ruhet..." : saved ? "U ruajt ✓" : "Ruaj"}
      </button>
      <p
        aria-live="polite"
        className={`w-full text-sm ${
          result.status === "error" ? "text-red-700" : "text-green-700"
        }`}
      >
        {!pending && (saved || result.status === "error") ? result.message : ""}
      </p>
    </form>
  );
}
