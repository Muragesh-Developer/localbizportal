import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/site/ProductImage";
import { uploadImage } from "@/lib/upload";

export function ImageUpload({ value, onChange, userId, aspect = "square" }: { value: string | null; onChange: (url: string) => void; userId: string; aspect?: "square" | "wide" }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handle(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadImage(file, userId);
      onChange(url);
      toast.success("Image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <ProductImage src={value} alt="Preview" className={aspect === "square" ? "size-24 rounded-xl border" : "h-24 w-40 rounded-xl border"} />
      <div>
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => void handle(e.target.files?.[0])} />
        <Button type="button" variant="outline" size="sm" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />} {value ? "Change image" : "Upload image"}
        </Button>
        <p className="mt-1 text-xs text-muted-foreground">JPG or PNG, up to 5 MB</p>
      </div>
    </div>
  );
}
