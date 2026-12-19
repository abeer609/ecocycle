"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CircleAlert,
  Lock,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Save,
  UserRound,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient, clearAuthTokenCache } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-messages";
import { fetchProfile, type ProfileUser } from "@/lib/customer-api";
import { cn } from "@/lib/utils";

const PHONE_PATTERN = /^\+?[0-9\s\-()]{7,20}$/;

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function ProfileAvatar({
  image,
  name,
  className,
}: {
  image: string | null;
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 bg-cover bg-center font-heading text-2xl font-semibold text-primary",
        className,
      )}
      style={image ? { backgroundImage: `url(${JSON.stringify(image)})` } : undefined}
    >
      {image ? null : getInitials(name) || <UserRound className="size-8" />}
    </span>
  );
}

export function CustomerProfile() {
  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
  });

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Account settings"
        title="Customer Profile"
        description="View and update your personal information. Your email address is used for sign-in and cannot be changed here."
      />

      {profileQuery.isPending ? <ProfileSkeleton /> : null}

      {profileQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CircleAlert className="size-6 text-destructive" aria-hidden="true" />
            <p className="font-heading text-lg font-semibold">Unable to load your profile</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {profileQuery.error instanceof Error
                ? profileQuery.error.message
                : "Something went wrong while fetching your profile details."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void profileQuery.refetch();
              }}
            >
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {profileQuery.data ? (
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <ProfileSummary profile={profileQuery.data} />
          <ProfileForm initialProfile={profileQuery.data} />
        </div>
      ) : null}
    </div>
  );
}

function ProfileSummary({ profile }: { profile: ProfileUser }) {
  return (
    <Card className="h-fit">
      <CardHeader className="items-center text-center">
        <ProfileAvatar image={profile.image} name={profile.name} className="mb-2 size-24" />
        <CardTitle className="font-heading text-xl font-semibold">{profile.name}</CardTitle>
        <CardDescription className="break-all">{profile.email}</CardDescription>
        <Badge variant="secondary" className="mt-1 capitalize">
          {profile.role}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex items-start gap-2.5 rounded-lg bg-muted/40 px-3 py-2.5">
          <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Email address
            </p>
            <p className="break-all">{profile.email}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5 rounded-lg bg-muted/40 px-3 py-2.5">
          <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Phone number
            </p>
            <p>{profile.phone ?? "Not provided"}</p>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your profile information helps operators reach you about collection requests and helps us
          keep your account secure.
        </p>
      </CardContent>
    </Card>
  );
}

function ProfileForm({ initialProfile }: { initialProfile: ProfileUser }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(initialProfile.name);
  const [phone, setPhone] = useState(initialProfile.phone ?? "");
  const [image, setImage] = useState(initialProfile.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  const savedImage = initialProfile.image ?? "";
  const savedPhone = initialProfile.phone ?? "";
  const isDirty = name !== initialProfile.name || phone !== savedPhone || image !== savedImage;

  function resetForm() {
    setName(initialProfile.name);
    setPhone(savedPhone);
    setImage(savedImage);
    setErrors({});
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const nextErrors: { name?: string; phone?: string } = {};

    if (trimmedName.length < 2) {
      nextErrors.name = "Full name must be at least 2 characters.";
    } else if (trimmedName.length > 80) {
      nextErrors.name = "Full name must be 80 characters or fewer.";
    }

    if (!trimmedPhone) {
      nextErrors.phone = "Enter a phone number.";
    } else if (!PHONE_PATTERN.test(trimmedPhone)) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (uploading) {
      setFormError("Wait for your profile photo upload to finish before saving.");
      return;
    }

    setSaving(true);
    try {
      const finalImage = image.trim() ? image.trim() : null;
      const { error } = await authClient.updateUser({
        name: trimmedName,
        phone: trimmedPhone,
        image: finalImage,
      });

      if (error) {
        const message = getAuthErrorMessage(error);
        setFormError(message);
        toast.error(message);
        return;
      }

      clearAuthTokenCache();
      const updated: ProfileUser = {
        ...initialProfile,
        name: trimmedName,
        phone: trimmedPhone,
        image: finalImage,
      };
      queryClient.setQueryData(["profile"], updated);
      setName(trimmedName);
      setPhone(trimmedPhone);
      setImage(finalImage ?? "");
      toast.success("Profile updated successfully.");
    } catch {
      const message = "Unable to update your profile right now. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  const busy = saving || uploading;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg font-semibold">Edit profile</CardTitle>
        <CardDescription>
          Update your display name, phone number, and profile photo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          ) : null}

          <ImageUpload
            purpose="profile"
            value={image}
            onChange={(url) => {
              setImage(url);
              setFormError(null);
            }}
            onUploadingChange={setUploading}
            label="Profile photo"
            description="JPEG, PNG, or WebP up to 5MB. Remove the photo any time to use your initials."
            disabled={saving}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="profile-name">
                Full name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="profile-name"
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setErrors((previous) => ({ ...previous, name: undefined }));
                  setFormError(null);
                }}
                aria-invalid={Boolean(errors.name)}
                disabled={saving}
              />
              {errors.name ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-email">
                Email address <Lock className="size-3 text-muted-foreground" aria-hidden="true" />
              </Label>
              <Input
                id="profile-email"
                type="email"
                value={initialProfile.email}
                readOnly
                aria-readonly="true"
                aria-describedby="profile-email-hint"
                className="cursor-not-allowed bg-muted/50 text-muted-foreground"
              />
              <p id="profile-email-hint" className="text-xs text-muted-foreground">
                Email cannot be changed from profile settings.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-phone">
                Phone number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+880 1XXX XXXXXX"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setErrors((previous) => ({ ...previous, phone: undefined }));
                  setFormError(null);
                }}
                aria-invalid={Boolean(errors.phone)}
                disabled={saving}
              />
              {errors.phone ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.phone}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              {uploading
                ? "Image upload in progress..."
                : isDirty
                  ? "You have unsaved changes."
                  : "Everything is up to date."}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={!isDirty || busy}
              >
                Reset
              </Button>
              <Button type="submit" disabled={!isDirty || busy}>
                {saving ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Save aria-hidden="true" />
                )}
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function ProfileSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]" aria-busy="true">
      <Card>
        <CardHeader className="items-center">
          <Skeleton className="size-24 rounded-full" />
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-9 w-full" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
          <div className="flex justify-end gap-2">
            <Skeleton className="h-9 w-20 rounded-lg" />
            <Skeleton className="h-9 w-32 rounded-lg" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
