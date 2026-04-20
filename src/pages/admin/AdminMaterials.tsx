import { useEffect, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  createMaterial,
  deleteMaterial,
  getMaterials,
  updateMaterial,
  type Material,
  type MaterialInput,
} from "@/lib/supabase";
import { UploadError, uploadPublicImage } from "@/lib/storage";

interface FormState {
  name: string;
  description: string;
  price_per_m2: string;
  image: File | null;
  image_url: string;
}

const emptyForm: FormState = {
  name: "",
  description: "",
  price_per_m2: "",
  image: null,
  image_url: "",
};

export default function AdminMaterials() {
  const { toast } = useToast();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void load();
  }, []);

  const load = async () => {
    try {
      setMaterials(await getMaterials());
    } catch {
      toast({
        title: "Greška",
        description: "Nije moguće učitati materijale.",
        variant: "destructive",
      });
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormData((prev) => ({ ...prev, image: file }));
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast({ title: "Naziv je obavezan", variant: "destructive" });
      return;
    }
    const price = Number.parseFloat(formData.price_per_m2);
    if (!Number.isFinite(price) || price <= 0) {
      toast({ title: "Cena po m² mora biti pozitivan broj", variant: "destructive" });
      return;
    }

    setSaving(true);
    try {
      let imageUrl = formData.image_url;
      if (formData.image) {
        imageUrl = await uploadPublicImage("materials", formData.image, "material");
      }

      const payload: MaterialInput = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price_per_m2: price,
        image_url: imageUrl || null,
      };

      if (editId) {
        await updateMaterial(editId, payload);
        toast({ title: "Ažurirano" });
      } else {
        await createMaterial(payload);
        toast({ title: "Dodato" });
      }

      setEditId(null);
      setFormData(emptyForm);
      await load();
    } catch (err) {
      const message =
        err instanceof UploadError ? err.message : "Nije moguće sačuvati materijal.";
      toast({ title: "Greška", description: message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (material: Material) => {
    setEditId(material.id);
    setFormData({
      name: material.name,
      description: material.description ?? "",
      price_per_m2: material.price_per_m2.toString(),
      image: null,
      image_url: material.image_url ?? "",
    });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Obrisati materijal?")) return;
    try {
      await deleteMaterial(id);
      toast({ title: "Obrisano" });
      await load();
    } catch {
      toast({ title: "Greška pri brisanju", variant: "destructive" });
    }
  };

  const handleAdd = () => {
    setEditId(null);
    setFormData(emptyForm);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Materijali</h2>
        <Button onClick={handleAdd}>+ Dodaj novi</Button>
      </div>

      <div className="bg-card p-6 rounded-lg border mb-8">
        <h3 className="text-lg font-semibold mb-4">
          {editId ? "Izmeni materijal" : "Dodaj materijal"}
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="material-name">Naziv</Label>
            <Input
              id="material-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="material-description">Opis</Label>
            <Textarea
              id="material-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="material-price">Cena po m²</Label>
            <Input
              id="material-price"
              type="number"
              min="0"
              step="1"
              value={formData.price_per_m2}
              onChange={(e) => setFormData({ ...formData, price_per_m2: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="material-image">Slika</Label>
            <div className="flex items-center gap-4">
              <input
                id="material-image"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-muted-foreground
                  file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0
                  file:text-sm file:font-semibold file:bg-accent file:text-foreground
                  hover:file:bg-accent/80"
              />
              {formData.image_url && (
                <div className="relative">
                  <img
                    src={formData.image_url}
                    alt="Preview"
                    className="w-16 h-16 object-cover rounded border"
                  />
                  <button
                    type="button"
                    aria-label="Ukloni sliku"
                    onClick={() =>
                      setFormData({ ...formData, image_url: "", image: null })
                    }
                    className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <Button onClick={handleSave} className="w-full" disabled={saving}>
            {saving ? "Snimanje..." : editId ? "Sačuvaj izmene" : "Dodaj materijal"}
          </Button>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Slika</TableHead>
            <TableHead>Naziv</TableHead>
            <TableHead>Cena (RSD/m²)</TableHead>
            <TableHead>Akcije</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {materials.map((m) => (
            <TableRow key={m.id}>
              <TableCell>
                {m.image_url && (
                  <img
                    src={m.image_url}
                    alt={m.name}
                    className="w-10 h-10 object-cover rounded border"
                  />
                )}
              </TableCell>
              <TableCell>{m.name}</TableCell>
              <TableCell>{m.price_per_m2.toLocaleString()}</TableCell>
              <TableCell className="space-x-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(m)}>
                  Izmeni
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(m.id)}>
                  Obriši
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
