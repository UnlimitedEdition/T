import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useFAQs } from "@/hooks/queries/useFAQs";
import {
  useCreateFAQ,
  useDeleteFAQ,
  useUpdateFAQ,
} from "@/hooks/mutations/useFAQMutations";
import type { FAQ, FAQInput } from "@/lib/supabase";

interface FormState {
  question: string;
  answer: string;
  category: string;
  order_position: number;
}

const emptyForm: FormState = {
  question: "",
  answer: "",
  category: "general",
  order_position: 0,
};

export default function AdminFAQ() {
  const { toast } = useToast();
  const { data: faqs, isLoading, isError } = useFAQs();
  const createFAQ = useCreateFAQ();
  const updateFAQ = useUpdateFAQ();
  const deleteFAQ = useDeleteFAQ();

  const [editId, setEditId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormState>(emptyForm);

  const handleEdit = (faq: FAQ) => {
    setEditId(faq.id);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      order_position: faq.order_position,
    });
  };

  const handleAdd = () => {
    setEditId(null);
    setFormData(emptyForm);
  };

  const handleSave = async () => {
    if (!formData.question.trim() || !formData.answer.trim()) {
      toast({ title: "Pitanje i odgovor su obavezni", variant: "destructive" });
      return;
    }
    const payload: FAQInput = {
      question: formData.question.trim(),
      answer: formData.answer.trim(),
      category: formData.category.trim() || "general",
      order_position: formData.order_position,
    };
    const mutation = editId
      ? updateFAQ.mutateAsync({ id: editId, input: payload })
      : createFAQ.mutateAsync(payload);
    try {
      await mutation;
      toast({ title: "Sačuvano" });
      setEditId(null);
      setFormData(emptyForm);
    } catch {
      toast({ title: "Greška pri čuvanju", variant: "destructive" });
    }
  };

  const handleDelete = (id: number) => {
    if (!window.confirm("Obrisati pitanje?")) return;
    deleteFAQ.mutate(id, {
      onSuccess: () => toast({ title: "Obrisano" }),
      onError: () => toast({ title: "Greška pri brisanju", variant: "destructive" }),
    });
  };

  const saving = createFAQ.isPending || updateFAQ.isPending;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">FAQ</h2>
        <Button onClick={handleAdd}>+ Dodaj pitanje</Button>
      </div>

      <div className="bg-card p-6 rounded-lg border mb-8">
        <h3 className="text-lg font-semibold mb-4">
          {editId ? "Izmeni pitanje" : "Dodaj novo pitanje"}
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="faq-question">Pitanje</Label>
            <Input
              id="faq-question"
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="faq-answer">Odgovor</Label>
            <Textarea
              id="faq-answer"
              value={formData.answer}
              onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
              className="min-h-[100px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="faq-category">Kategorija</Label>
              <Input
                id="faq-category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="faq-order">Redosled</Label>
              <Input
                id="faq-order"
                type="number"
                min="0"
                value={formData.order_position}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    order_position: Number.parseInt(e.target.value, 10) || 0,
                  })
                }
              />
            </div>
          </div>
          <Button onClick={handleSave} className="w-full" disabled={saving}>
            {saving ? "Snimanje..." : editId ? "Sačuvaj izmene" : "Dodaj pitanje"}
          </Button>
        </div>
      </div>

      {isLoading && <p className="text-muted-foreground">Učitavanje...</p>}
      {isError && <p className="text-destructive">Greška pri učitavanju.</p>}
      <div className="space-y-4">
        {faqs?.map((f) => (
          <div key={f.id} className="border p-4 rounded-lg">
            <div className="flex justify-between items-start gap-4">
              <div className="min-w-0">
                <h4 className="font-medium">{f.question}</h4>
                <p className="text-sm text-muted-foreground mt-1">{f.answer}</p>
                <span className="text-xs text-primary mt-2 inline-block">{f.category}</span>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" onClick={() => handleEdit(f)}>
                  Izmeni
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(f.id)}>
                  Obriši
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
