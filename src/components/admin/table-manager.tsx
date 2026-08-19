"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Armchair, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorNotice } from "@/components/ui/states";
import { sendJson } from "@/lib/api-client";
import { cn } from "@/lib/cn";

type Table = {
  id: string;
  number: number;
  isActive: boolean;
  _count: { orders: number };
};

export function TableManager({ tables }: { tables: Table[] }) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle(table: Table) {
    setBusyId(table.id);
    setError(null);
    const message = await sendJson(`/api/tables/${table.id}`, "PATCH", {
      isActive: !table.isActive,
    });
    setBusyId(null);

    if (message) {
      setError(message);
      return;
    }
    router.refresh();
  }

  const activeCount = tables.filter((table) => table.isActive).length;

  return (
    <section aria-labelledby="tables-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="tables-heading" className="text-lg font-semibold text-ink">
          Tables{" "}
          <span className="ml-1 text-sm font-normal text-ink-muted">
            {activeCount} of {tables.length} open
          </span>
        </h2>
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus aria-hidden className="size-4" />
          New table
        </Button>
      </div>

      {error && <ErrorNotice className="mb-4" title="Could not update" description={error} />}

      {tables.length === 0 ? (
        <EmptyState
          icon={Armchair}
          title="No tables yet"
          description="Dine-in orders need a table to sit at — add the first one."
          action={<Button onClick={() => setDialogOpen(true)}>Add a table</Button>}
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {tables.map((table) => (
            <li
              key={table.id}
              className={cn(
                "rounded-lg border bg-surface p-4",
                table.isActive ? "border-line" : "border-dashed border-line-strong",
                busyId === table.id && "opacity-60",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-display text-2xl text-ink tabular">{table.number}</span>
                <Badge tone={table.isActive ? "success" : "neutral"}>
                  {table.isActive ? "Open" : "Closed"}
                </Badge>
              </div>

              <p className="mt-2 text-xs text-ink-muted tabular">
                {table._count.orders} {table._count.orders === 1 ? "order" : "orders"}
              </p>

              <Button
                variant="secondary"
                size="sm"
                className="mt-3 w-full"
                disabled={busyId === table.id}
                onClick={() => toggle(table)}
              >
                {table.isActive ? "Close" : "Open"}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-xs leading-relaxed text-ink-muted">
        Closing a table removes it from the dine-in picker at checkout. Tables are never deleted —
        past orders keep the table they were served at.
      </p>

      <NewTableDialog
        key={dialogOpen ? "open" : "closed"}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </section>
  );
}

function NewTableDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const message = await sendJson("/api/tables", "POST", { number: Number(number) });

    setIsSubmitting(false);
    if (message) {
      setError(message);
      return;
    }

    onClose();
    router.refresh();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New table"
      description="Numbers are unique and shown to customers at checkout."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field id="table-number" label="Table number" required>
          <Input
            id="table-number"
            type="number"
            min="1"
            max="999"
            required
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            className="w-32"
          />
        </Field>

        {error && <ErrorNotice title="Could not add" description={error} />}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Add table
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
