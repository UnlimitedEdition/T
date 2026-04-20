import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Calculator, Loader2, Send } from "lucide-react";
import type { LedType, Material, ModelType } from "@/lib/supabase";
import { MIN_PRICE, type ConfiguratorState, type ProductType } from "./types";

interface SettingsPanelProps {
  config: ConfiguratorState;
  materials: Material[];
  price: number;
  isCalculating: boolean;
  onChange: <K extends keyof ConfiguratorState>(
    key: K,
    value: ConfiguratorState[K],
  ) => void;
  onOpenInquiry: () => void;
}

export default function SettingsPanel({
  config,
  materials,
  price,
  isCalculating,
  onChange,
  onOpenInquiry,
}: SettingsPanelProps) {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Calculator className="w-5 h-5 mr-2" aria-hidden="true" />
          Podešavanja
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="width">Širina (mm)</Label>
            <Input
              id="width"
              type="number"
              min={50}
              max={5000}
              value={config.width}
              onChange={(e) =>
                onChange("width", Number.parseInt(e.target.value, 10) || 0)
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="height">Visina (mm)</Label>
            <Input
              id="height"
              type="number"
              min={50}
              max={5000}
              value={config.height}
              onChange={(e) =>
                onChange("height", Number.parseInt(e.target.value, 10) || 0)
              }
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Materijal</Label>
          <Select
            value={config.materialId?.toString() ?? ""}
            onValueChange={(value) =>
              onChange("materialId", Number.parseInt(value, 10))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Izaberite materijal" />
            </SelectTrigger>
            <SelectContent>
              {materials.map((m) => (
                <SelectItem key={m.id} value={m.id.toString()}>
                  {m.name} ({m.price_per_m2.toLocaleString()} RSD/m²)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Tip proizvoda</Label>
          <Select
            value={config.productType}
            onValueChange={(v) => onChange("productType", v as ProductType)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tabla">Tabla</SelectItem>
              <SelectItem value="privezak">Privezak</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Tip modela</Label>
          <Select
            value={config.model}
            onValueChange={(v) => onChange("model", v as ModelType)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="single">Jedna tabla</SelectItem>
              <SelectItem value="double">Dve table</SelectItem>
              <SelectItem value="3d_letters">Jedna tabla + 3D slova</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="led-toggle">LED osvetljenje</Label>
              <div className="text-sm text-muted-foreground">5V / 220V</div>
            </div>
            <Switch
              id="led-toggle"
              checked={config.ledLighting}
              onCheckedChange={(v) => onChange("ledLighting", v)}
            />
          </div>

          {config.ledLighting && (
            <div className="space-y-2">
              <Label>Tip LED napajanja</Label>
              <Select
                value={config.ledType}
                onValueChange={(v) => onChange("ledType", v as LedType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5V">5V (USB napajanje)</SelectItem>
                  <SelectItem value="220V">220V (direktno iz struje)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <Separator />

        <div className="bg-muted rounded-lg p-4" aria-live="polite">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Procenjena cena:</span>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary flex items-center gap-2">
                {isCalculating && (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                )}
                {price.toLocaleString()} RSD
              </div>
              {price === MIN_PRICE && (
                <div className="text-xs text-muted-foreground">
                  Minimalna porudžbina
                </div>
              )}
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            Cena je informativnog karaktera
          </div>
        </div>

        <Button
          variant="hero"
          size="lg"
          className="w-full"
          onClick={onOpenInquiry}
          disabled={config.materialId == null}
        >
          <Send className="w-4 h-4 mr-2" aria-hidden="true" />
          Pošalji upit za ponudu
        </Button>
      </CardContent>
    </Card>
  );
}
