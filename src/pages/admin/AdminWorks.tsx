import { useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Upload, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useWorks } from "@/hooks/queries/useWorks";
import { useMaterials } from "@/hooks/queries/useMaterials";
import {
  useCreateWork,
  useDeleteWork,
  useUpdateWork,
} from "@/hooks/mutations/useWorkMutations";
import type { Work, WorkInput } from "@/lib/supabase";
import { UploadError, uploadPublicImage } from "@/lib/storage";

interface FormState {
  title: string;
  description: string;
  dimensions: string;
  has_led: boolean;
  tags: string;
  images: string[];
  material_id: string;
}

const emptyForm: FormState = {
  title: "",
  description: "",
  dimensions: "",
  has_led: false,
  tags: "",
  images: [],
  material_id: "",
};

export default function AdminWorks() {
  const { toast } = useToast();
  const { data: works, isLoading, isError } = useWorks();
  const { data: materials } = useMaterials();
  const createWork = useCreateWork();
  const updateWork = useUpdateWork();
  const deleteWork = useDeleteWork();

  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormState>(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);

  const handleEdit = (work: Work) => {
    setEditId(work.id);
    setFormData({
      title: work.title,
      description: work.description ?? "",
      dimensions: work.dimensions ?? "",
      has_led: work.has_led,
      tags: (work.tags ?? []).join(", "),
      images: work.images ?? [],
      material_id: work.material_id.toString(),
    });
    setFiles([]);
  };

  const handleAddNew = () => {
    setEditId(null);
    setFormData(emptyForm);
    setFiles([]);
  };

  const handleDelete = (id: number) => {
    if (!window.confirm("Obrisati ovaj rad?")) return;
    deleteWork.mutate(id, {
      onSuccess: () => toast({ title: "Rad obrisan" }),
      onError: () => toast({ title: "Greška pri brisanju", variant: "destructive" }),
    });
  };

  const handleFilesSelected = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setFiles((prev) => [...prev, ...Array.from(e.target.files as FileList)]);
    e.target.value = "";
  };

  const uploadPendingFiles = async (): Promise<string[]> => {
    if (files.length === 0) return formData.images;
    setUploading(true);
    const uploaded: string[] = [...formData.images];
    try {
      for (const file of files) {
        try {
          const url = await uploadPublicImage("gallery-images", file, "work");
          uploaded.push(url);
        } catch (err) {
          const message = err instanceof UploadError ? err.message : "Upload nije uspeo.";
          toast({
            title: `Greška: ${file.name}`,
            description: message,
            variant: "destructive",
          });
        }
      }
      return uploaded;
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast({ title: "Naslov je obavezan", variant: "destructive" });
      return;
    }
    if (!formData.material_id) {
      toast({ title: "Izaberite materijal", variant: "destructive" });
      return;
    }

    const finalImages = await uploadPendingFiles();
    const payload: WorkInput = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      dimensions: formData.dimensions.trim() || null,
      has_led: formData.has_led,
      tags: formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      images: finalImages,
      material_id: Number.parseInt(formData.material_id, 10),
    };

    try {
      if (editId) {
        await updateWork.mutateAsync({ id: editId, input: payload });
        toast({ title: "Rad ažuriran" });
      } else {
        await createWork.mutateAsync(payload);
        toast({ title: "Rad dodat" });
      }
      setEditId(null);
      setFormData(emptyForm);
      setFiles([]);
    } catch {
      toast({
        title: "Greška",
        description: "Nije moguće sačuvati rad.",
        variant: "destructive",
      });
    }
  };

  const removeImage = (url: string) =>
    setFormData((prev) => ({ ...prev, images: prev.images.filter((img) => img !== url) }));

  const removeFile = (index: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== index));

  const saving = uploading || createWork.isPending || updateWork.isPending;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Galerija radova</h2>
        <Button onClick={handleAddNew}>+ Dodaj novi rad</Button>
      </div>

      <div className="bg-card p-6 rounded-lg border mb-8">
        <h3 className="text-lg font-semibold mb-4">
          {editId ? "Izmeni rad" : "Dodaj novi rad"}
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="work-title">Naslov</Label>
            <Input
              id="work-title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="work-description">Opis</Label>
            <Textarea
              id="work-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="work-dimensions">Dimenzije (npr. 300x150mm)</Label>
            <Input
              id="work-dimensions"
              value={formData.dimensions}
              onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Materijal</Label>
            <Select
              value={formData.material_id}
              onValueChange={(value) => setFormData({ ...formData, material_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Izaberite materijal" />
              </SelectTrigger>
              <SelectContent>
                {(materials ?? []).map((m) => (
                  <SelectItem key={m.id} value={m.id.toString()}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="has_led"
              checked={formData.has_led}
              onChange={(e) => setFormData({ ...formData, has_led: e.target.checked })}
            />
            <Label htmlFor="has_led" className="cursor-pointer">
              LED osvetljenje
            </Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="work-tags">Tagovi (razdvojeni zarezom)</Label>
            <Input
              id="work-tags"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="tabla, led, akril"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="work-images">Slike</Label>
            <input
              id="work-images"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesSelected}
              className="block w-full text-sm text-muted-foreground
                file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0
                file:text-sm file:font-semibold file:bg-accent file:text-foreground
                hover:file:bg-accent/80"
            />
            <p className="text-xs text-muted-foreground">Možete dodati više slika (max 2 MB svaka).</p>
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Slike za upload:</p>
              {files.map((file, i) => (
                <div
                  key={`${file.name}-${i}`}
                  className="flex items-center justify-between text-sm bg-muted p-2 rounded"
                >
                  <span className="truncate">{file.name}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => removeFile(i)}
                    aria-label={`Ukloni ${file.name}`}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {formData.images.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Uploadovane slike:</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {formData.images.map((url, i) => (
                  <div key={url} className="relative group">
                    <img
                      src={url}
                      alt={`Slika ${i + 1}`}
                      className="w-full h-20 object-cover rounded border"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full opacity-0 group-hover:opacity-100 transition"
                      onClick={() => removeImage(url)}
                      aria-label="Ukloni sliku"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button onClick={handleSave} className="w-full" disabled={saving}>
            {saving ? (
              <>
                <Upload className="mr-2 h-4 w-4 animate-spin" />
                Upload u toku...
              </>
            ) : editId ? (
              "Sačuvaj izmene"
            ) : (
              "Dodaj rad"
            )}
          </Button>
        </div>
      </div>

      {isLoading && <p className="text-muted-foreground">Učitavanje...</p>}
      {isError && <p className="text-destructive">Greška pri učitavanju.</p>}

      <div className="space-y-4">
        {works?.map((work) => {
          const materialName =
            work.materials?.name ??
            (materials ?? []).find((m) => m.id === work.material_id)?.name ??
            "Nepoznato";
          return (
            <div key={work.id} className="border p-4 rounded-lg">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h4 className="font-medium">{work.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {work.dimensions} • {materialName} • {(work.tags ?? []).join(", ")}
                  </p>
                  {work.has_led && <Badge className="mt-1">LED</Badge>}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(work)}>
                    Izmeni
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(work.id)}>
                    Obriši
                  </Button>
                </div>
              </div>

              {work.images && work.images.length > 0 && (
                <div className="flex gap-2 mt-3">
                  {work.images.slice(0, 3).map((img, i) => (
                    <img
                      key={img}
                      src={img}
                      alt={`${work.title} - preview ${i + 1}`}
                      className="w-16 h-16 object-cover rounded border"
                    />
                  ))}
                  {work.images.length > 3 && (
                    <div className="w-16 h-16 bg-muted flex items-center justify-center rounded border text-sm">
                      +{work.images.length - 3}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
