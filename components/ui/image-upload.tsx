"use client";

import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { apiFetch, ApiError } from "@/lib/api";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_MB,
  type ImageUploadPurpose,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

interface UploadImageResponse {
  url: string;
  publicId?: string;
  width?: number;
  height?: number;
  format?: string;
}

export interface ImageUploadProps {
  purpose: ImageUploadPurpose;
  value?: string | null;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function ImageUpload({
  purpose,
  value,
  onChange,
  onUploadingChange,
  label,
  description,
  error,
  required = false,
  disabled = false,
  className,
}: ImageUploadProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const previewUrl = localPreview ?? value ?? "";
  const shownError = localError ?? error;

  useEffect(() => {
    if (!localPreview) return;
    return () => URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  function updateUploading(next: boolean) {
    setUploading(next);
    onUploadingChange?.(next);
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setLocalError(null);

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      const message = "Only JPEG, PNG, and WebP images are allowed.";
      setLocalError(message);
      toast.error(message);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      const message = `Image must be ${MAX_IMAGE_SIZE_MB}MB or smaller.`;
      setLocalError(message);
      toast.error(message);
      return;
    }

    if (file.size === 0) {
      const message = "The selected image is empty.";
      setLocalError(message);
      toast.error(message);
      return;
    }

    setLocalPreview(URL.createObjectURL(file));
    updateUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("purpose", purpose);

      const result = await apiFetch<UploadImageResponse>("/uploads/image", {
        method: "POST",
        body: formData,
      });

      if (!result.url) {
        throw new Error("Upload response did not include an image URL");
      }

      onChange(result.url);
      toast.success("Image uploaded");
    } catch (uploadError) {
      const message =
        uploadError instanceof ApiError
          ? uploadError.message
          : "Unable to upload image. Please try again.";
      setLocalError(message);
      toast.error(message);
    } finally {
      setLocalPreview(null);
      updateUploading(false);
    }
  }

  function handleRemove() {
    setLocalError(null);
    onChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label ? (
        <Label htmlFor={inputId}>
          {label}
          {required ? <span className="text-destructive"> *</span> : null}
        </Label>
      ) : null}

      {previewUrl ? (
        <div
          className={cn(
            "relative overflow-hidden rounded-lg border border-input bg-muted/30",
            shownError && "border-destructive",
          )}
        >
          <div
            role="img"
            aria-label="Selected image preview"
            className="h-40 w-full bg-muted bg-cover bg-center"
            style={{ backgroundImage: `url(${JSON.stringify(previewUrl)})` }}
          />
          {uploading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/75 text-sm font-medium">
              <Loader2 className="size-6 animate-spin text-primary" />
              Uploading image...
            </div>
          ) : (
            <div className="absolute right-2 top-2 flex gap-1">
              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                onClick={openFilePicker}
                disabled={disabled}
                aria-label="Replace image"
              >
                <Upload />
              </Button>
              {value ? (
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-sm"
                  onClick={handleRemove}
                  disabled={disabled}
                  aria-label="Remove image"
                >
                  <Trash2 />
                </Button>
              ) : null}
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={openFilePicker}
          disabled={disabled || uploading}
          className={cn(
            "flex h-40 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-muted/30 px-4 text-center transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-60",
            shownError && "border-destructive",
          )}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          </span>
          <span className="text-sm font-medium">
            {uploading ? "Uploading image..." : "Click to upload an image"}
          </span>
          <span className="text-xs text-muted-foreground">
            JPEG, PNG, or WebP up to {MAX_IMAGE_SIZE_MB}MB
          </span>
        </button>
      )}

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="sr-only"
        onChange={handleFileChange}
        disabled={disabled || uploading}
        aria-invalid={Boolean(shownError)}
        aria-required={required || undefined}
      />

      {shownError ? (
        <p className="text-xs text-destructive">{shownError}</p>
      ) : description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
