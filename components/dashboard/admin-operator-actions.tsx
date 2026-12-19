"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, ShieldAlert, Trash2, UserCheck, UserX } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  activateOperatorAccount,
  createOperatorAccount,
  deactivateOperatorAccount,
  deleteOperatorAccount,
  updateOperatorAccount,
} from "@/lib/admin-operator-accounts";
import type { AdminOperator } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function OperatorStatusBadge({ active }: { active: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        active
          ? "border-primary/30 bg-primary/10 text-primary"
          : "border-border bg-muted text-muted-foreground",
      )}
    >
      {active ? "Active" : "Inactive"}
    </Badge>
  );
}

export function OperatorFormDialog({
  operator,
  onClose,
}: {
  operator: AdminOperator | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(operator?.name ?? "");
  const [email, setEmail] = useState(operator?.email ?? "");
  const [phone, setPhone] = useState(operator?.phone ?? "");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setFormError("Full name must be at least 2 characters.");
      return;
    }
    if (!operator && !EMAIL_REGEX.test(trimmedEmail)) {
      setFormError("Enter a valid email address.");
      return;
    }
    if (!PHONE_REGEX.test(trimmedPhone)) {
      setFormError("Enter a valid phone number.");
      return;
    }
    if (!operator && password.length < 8) {
      setFormError("Temporary password must be at least 8 characters.");
      return;
    }

    setFormError(null);
    setSubmitting(true);
    try {
      if (operator) {
        await updateOperatorAccount(operator.id, { name: trimmedName, phone: trimmedPhone });
      } else {
        await createOperatorAccount({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          password,
        });
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-operators"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
        operator
          ? queryClient.invalidateQueries({ queryKey: ["admin-operator", operator.id] })
          : Promise.resolve(),
      ]);
      toast.success(operator ? "Operator updated" : "Operator account created");
      onClose();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to save the operator account.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{operator ? "Edit operator" : "Create operator account"}</DialogTitle>
          <DialogDescription>
            {operator
              ? "Update the operator's name or phone number. Inactive operators can be reactivated from the operator list."
              : "Create an operator account with a temporary password. Only administrators can create operator accounts."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="operator-name">
              Full name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="operator-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Nusrat Jahan"
              maxLength={80}
              disabled={submitting}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="operator-email">
              Email <span className="text-destructive">*</span>
            </Label>
            <Input
              id="operator-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="operator@ecocycle.com"
              autoComplete="off"
              disabled={submitting || Boolean(operator)}
              readOnly={Boolean(operator)}
              className={operator ? "bg-muted/40 text-muted-foreground" : undefined}
            />
            {operator ? (
              <p className="text-xs text-muted-foreground">
                Operator email addresses are fixed after account creation.
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="operator-phone">
              Phone number <span className="text-destructive">*</span>
            </Label>
            <Input
              id="operator-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+8801712345678"
              maxLength={20}
              disabled={submitting}
            />
          </div>

          {!operator ? (
            <div className="space-y-1.5">
              <Label htmlFor="operator-password">
                Temporary password <span className="text-destructive">*</span>
              </Label>
              <Input
                id="operator-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                maxLength={128}
                disabled={submitting}
              />
              <p className="text-xs text-muted-foreground">
                Share this password securely with the operator so they can sign in.
              </p>
            </div>
          ) : null}

          {formError ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {operator ? "Save changes" : "Create operator"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function OperatorToggleDialog({
  operator,
  onClose,
}: {
  operator: AdminOperator;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const deactivating = operator.active;

  const mutation = useMutation({
    mutationFn: () =>
      deactivating
        ? deactivateOperatorAccount(operator.id)
        : activateOperatorAccount(operator.id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-operators"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-operator", operator.id] }),
      ]);
      toast.success(deactivating ? "Operator deactivated" : "Operator activated");
      onClose();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : deactivating
            ? "Unable to deactivate the operator."
            : "Unable to activate the operator.",
      );
    },
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{deactivating ? "Deactivate operator" : "Activate operator"}</DialogTitle>
          <DialogDescription>
            {deactivating
              ? `Deactivate ${operator.name}? They will no longer be able to sign in or be assigned to requests, and any active sessions will end.`
              : `Activate ${operator.name}? They will be able to sign in and receive new request assignments again.`}
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          {deactivating
            ? "Existing requests remain linked to this operator for record keeping. If the operator has existing collection records, keep the account deactivated instead of deleting it."
            : "Only active operators can be assigned to approved collection requests."}
        </p>
        <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant={deactivating ? "destructive" : "default"}
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : deactivating ? (
              <UserX aria-hidden="true" />
            ) : (
              <UserCheck aria-hidden="true" />
            )}
            {deactivating ? "Deactivate operator" : "Activate operator"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function OperatorDeleteDialog({
  operator,
  onClose,
  onDeleted,
}: {
  operator: AdminOperator;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => deleteOperatorAccount(operator.id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-operators"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
      ]);
      queryClient.removeQueries({ queryKey: ["admin-operator", operator.id] });
      toast.success("Operator account deleted");
      onClose();
      onDeleted?.();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Unable to delete the operator account.",
      );
    },
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete operator account</DialogTitle>
          <DialogDescription>
            {operator.canDelete
              ? `Delete ${operator.name}'s account? This removes their login and cannot be undone.`
              : `${operator.name} has assigned collection requests and cannot be deleted.`}
          </DialogDescription>
        </DialogHeader>

        {operator.canDelete ? (
          <>
            <p className="text-sm text-muted-foreground">
              This operator has no assigned collection records, so their account can be safely
              removed.
            </p>
            <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={mutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => mutation.mutate()}
                disabled={mutation.isPending}
              >
                {mutation.isPending ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 aria-hidden="true" />
                )}
                Delete operator
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start gap-2 rounded-lg bg-muted/40 px-3 py-2.5 text-sm text-muted-foreground">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
              <p>
                Existing collection records must remain linked to this operator. Deactivate the
                account instead to disable sign-in and new assignments.
              </p>
            </div>
            <div className="flex justify-end border-t border-border/60 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
