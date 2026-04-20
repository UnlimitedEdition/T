import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import type { Material } from "@/lib/supabase";
import { inquirySchema, type InquiryFormValues } from "@/lib/validation";
import type { ConfiguratorState } from "./types";

interface InquiryFormProps {
  config: ConfiguratorState;
  materials: Material[];
  price: number;
  onCancel: () => void;
  onSubmit: (values: InquiryFormValues) => Promise<void>;
}

const MODEL_LABEL: Record<ConfiguratorState["model"], string> = {
  single: "Jedna tabla",
  double: "Dve table",
  "3d_letters": "3D slova",
};

export default function InquiryForm({
  config,
  materials,
  price,
  onCancel,
  onSubmit,
}: InquiryFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      customer_name: "",
      customer_email: "",
      customer_phone: "",
      message: "",
    },
  });

  const materialName = materials.find((m) => m.id === config.materialId)?.name ?? "—";

  return (
    <Card className="mt-8 max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle>Pošaljite upit za ponudu</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Ime i prezime *</Label>
              <Input
                id="customerName"
                autoComplete="name"
                aria-invalid={!!errors.customer_name}
                {...register("customer_name")}
              />
              {errors.customer_name && (
                <p className="text-xs text-destructive">
                  {errors.customer_name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerEmail">Email *</Label>
              <Input
                id="customerEmail"
                type="email"
                autoComplete="email"
                aria-invalid={!!errors.customer_email}
                {...register("customer_email")}
              />
              {errors.customer_email && (
                <p className="text-xs text-destructive">
                  {errors.customer_email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerPhone">Telefon</Label>
              <Input
                id="customerPhone"
                autoComplete="tel"
                {...register("customer_phone")}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Dodatne napomene</Label>
            <Textarea id="message" rows={4} {...register("message")} />
          </div>

          <Separator />

          <div className="bg-muted rounded-lg p-4">
            <h4 className="font-semibold mb-2">Rezime porudžbine:</h4>
            <div className="space-y-1 text-sm">
              <Row label="Dimenzije" value={`${config.width}mm × ${config.height}mm`} />
              <Row label="Materijal" value={materialName} />
              <Row label="Model" value={MODEL_LABEL[config.model]} />
              {config.ledLighting && (
                <Row label="LED osvetljenje" value={config.ledType} accent />
              )}
              <Separator className="my-2" />
              <div className="flex justify-between font-semibold text-base">
                <span>Procenjena cena:</span>
                <span className="text-primary">{price.toLocaleString()} RSD</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={isSubmitting} className="flex-1" size="lg">
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Pošalji upit
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex-1"
              size="lg"
            >
              Otkaži
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

const Row = ({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) => (
  <div className={`flex justify-between ${accent ? "text-accent" : ""}`}>
    <span>{label}:</span>
    <span>{value}</span>
  </div>
);
