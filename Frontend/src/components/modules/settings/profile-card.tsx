"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useGetMe, useUpdateMyProfile, useUploadProfileImage } from "@/hooks";
import { toast } from "@/components/ui/toast";
import { getApiErrorMessage } from "@/lib/apiClient";
import { useState } from "react";

export function ProfileCard() {
  const { data } = useGetMe();
  const user = (data as { data?: Record<string, unknown> })?.data;
  const [name, setName] = useState<string | null>(null);
  const { mutate: updateProfile, isPending } = useUpdateMyProfile();
  const { mutate: uploadImage, isPending: uploading } = useUploadProfileImage();

  const currentName = (name ?? (user?.name as string) ?? "") as string;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadImage(file, {
      onSuccess: () => toast.add({ title: "Profile image updated", type: "success" }),
      onError: (err) =>
        toast.add({
          title: "Upload failed",
          description: getApiErrorMessage(err, "Could not upload image"),
          type: "error",
        }),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          {user?.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.imageUrl as string}
              alt="Profile"
              className="size-16 rounded-full object-cover ring-1 ring-border"
            />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-full bg-muted text-xl font-bold">
              {String(user?.name || "?").slice(0, 1)}
            </div>
          )}
          <div>
            <p className="font-medium">{String(user?.name || "")}</p>
            <p className="text-sm text-muted-foreground">{String(user?.email || "")}</p>
            <label className="mt-2 inline-flex cursor-pointer text-sm text-primary underline underline-offset-4">
              {uploading ? "Uploading..." : "Upload photo"}
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={currentName}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="sm:max-w-xs"
          />
          <Button
            disabled={isPending || !currentName || currentName === user?.name}
            onClick={() =>
              updateProfile(
                { name: currentName },
                {
                  onSuccess: () => {
                    toast.add({ title: "Profile updated", type: "success" });
                    setName(null);
                  },
                  onError: (err) =>
                    toast.add({
                      title: "Update failed",
                      description: getApiErrorMessage(err, "Could not update profile"),
                      type: "error",
                    }),
                },
              )
            }
          >
            {isPending ? "Saving..." : "Save name"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
