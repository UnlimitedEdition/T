import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { usePricingConfig } from "@/hooks/queries/usePricingConfig";
import { useUpdatePricing } from "@/hooks/mutations/usePricingMutations";
import type { PricingConfig } from "@/lib/supabase";

type NumericField = keyof Omit<PricingConfig, "id" | "material_id" | "updated_at">;

export default function AdminPricing() {
  const { toast } = useToast();
  const { data, isLoading, isError } = usePricingConfig();
  const updatePricing = useUpdatePricing();

  const [configs, setConfigs] = useState<PricingConfig[]>([]);

  useEffect(() => {
    if (data) setConfigs(data);
  }, [data]);

  const handleChange = (id: number, field: NumericField, value: string) => {
    const parsed = Number.parseFloat(value);
    setConfigs((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, [field]: Number.isFinite(parsed) ? parsed : 0 } : c,
      ),
    );
  };

  const handleSave = (id: number) => {
    const config = configs.find((c) => c.id === id);
    if (!config) return;
    updatePricing.mutate(
      { id, patch: config },
      {
        onSuccess: () => toast({ title: "Cena ažurirana" }),
        onError: () => toast({ title: "Greška pri čuvanju", variant: "destructive" }),
      },
    );
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Cenovna konfiguracija</h2>
      {isLoading && <p className="text-muted-foreground">Učitavanje...</p>}
      {isError && <p className="text-destructive">Greška pri učitavanju.</p>}
      <div className="space-y-4">
        {configs.map((c) => (
          <div key={c.id} className="border p-4 rounded-lg">
            <h3 className="font-medium mb-3">Materijal ID: {c.material_id}</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <NumericInput
                id={`base-${c.id}`}
                label="Cena po m²"
                value={c.base_price_m2}
                onChange={(v) => handleChange(c.id, "base_price_m2", v)}
              />
              <NumericInput
                id={`led-${c.id}`}
                label="LED fiksna cena"
                value={c.led_fixed_price}
                onChange={(v) => handleChange(c.id, "led_fixed_price", v)}
              />
              <NumericInput
                id={`min-${c.id}`}
                label="Minimalna porudžbina"
                value={c.minimum_order}
                onChange={(v) => handleChange(c.id, "minimum_order", v)}
              />
              <NumericInput
                id={`double-${c.id}`}
                label="Model Double (x)"
                step="0.1"
                value={c.model_double_multiplier}
                onChange={(v) => handleChange(c.id, "model_double_multiplier", v)}
              />
            </div>
            <Button
              size="sm"
              onClick={() => handleSave(c.id)}
              disabled={updatePricing.isPending}
            >
              Sačuvaj
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function NumericInput({
  id,
  label,
  value,
  step = "1",
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  step?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
