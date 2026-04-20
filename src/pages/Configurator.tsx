import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { useMaterials } from "@/hooks/queries/useMaterials";
import { useWorks } from "@/hooks/queries/useWorks";
import { useCalculatedPrice } from "@/hooks/queries/useCalculatedPrice";
import { useSubmitInquiry } from "@/hooks/mutations/useInquiryMutations";
import PreviewPanel from "./configurator/PreviewPanel";
import SettingsPanel from "./configurator/SettingsPanel";
import InquiryForm from "./configurator/InquiryForm";
import { useWorkTemplate } from "./configurator/useWorkTemplate";
import { DEFAULT_CONFIG, MIN_PRICE, type ConfiguratorState } from "./configurator/types";
import type { InquiryFormValues } from "@/lib/validation";

const Configurator = () => {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [config, setConfig] = useState<ConfiguratorState>(DEFAULT_CONFIG);
  const [showInquiryForm, setShowInquiryForm] = useState(false);

  const { data: materials = [] } = useMaterials();
  const { data: works } = useWorks();
  const submitInquiry = useSubmitInquiry();

  const priceQuery = useCalculatedPrice(
    config.materialId
      ? {
          width_mm: config.width,
          height_mm: config.height,
          material_id: config.materialId,
          model_type: config.model,
          has_led: config.ledLighting,
        }
      : null,
  );

  // Seed material from URL param or default to first.
  useEffect(() => {
    if (materials.length === 0) return;
    const materialIdFromUrl = searchParams.get("materialId");
    const id = materialIdFromUrl ? Number.parseInt(materialIdFromUrl, 10) : null;
    setConfig((prev) => {
      if (prev.materialId != null) return prev;
      if (id && materials.some((m) => m.id === id)) return { ...prev, materialId: id };
      return { ...prev, materialId: materials[0]?.id ?? null };
    });
  }, [materials, searchParams]);

  const workId = searchParams.get("workId");
  useWorkTemplate(
    works,
    workId,
    setConfig,
    () =>
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete("workId");
        return next;
      }),
    (work) =>
      toast({
        title: "Predloženi model učitan",
        description: `Zasnovano na radu: ${work.title}`,
      }),
    () =>
      toast({
        title: "Nije pronađen rad",
        description: "Rad sa tim ID-om ne postoji.",
        variant: "destructive",
      }),
  );

  const handleChange = <K extends keyof ConfiguratorState>(
    key: K,
    value: ConfiguratorState[K],
  ) => setConfig((prev) => ({ ...prev, [key]: value }));

  const handleSubmitInquiry = async (values: InquiryFormValues) => {
    if (!config.materialId) return;
    const price = priceQuery.data?.price ?? MIN_PRICE;
    try {
      await submitInquiry.mutateAsync({
        customer_name: values.customer_name,
        customer_email: values.customer_email,
        customer_phone: values.customer_phone?.trim() || null,
        material_id: config.materialId,
        width_mm: config.width,
        height_mm: config.height,
        model_type: config.model,
        has_led: config.ledLighting,
        led_type: config.ledLighting ? config.ledType : null,
        calculated_price: price,
        message: values.message?.trim() || null,
        attachment_url: null,
      });
      toast({
        title: "Uspešno poslato!",
        description: "Kontaktiraćemo vas uskoro.",
      });
      setShowInquiryForm(false);
    } catch {
      toast({
        title: "Greška",
        description: "Nije moguće poslati upit. Pokušajte ponovo.",
        variant: "destructive",
      });
    }
  };

  const price = priceQuery.data?.price ?? MIN_PRICE;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-20">
        <section className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Konfigurator table
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Kreirajte vašu personalizovanu tablu uz trenutni pregled i kalkulaciju
              cene
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <SettingsPanel
              config={config}
              materials={materials}
              price={price}
              isCalculating={priceQuery.isFetching}
              onChange={handleChange}
              onOpenInquiry={() => setShowInquiryForm(true)}
            />
            <PreviewPanel config={config} materials={materials} />
          </div>

          {showInquiryForm && (
            <InquiryForm
              config={config}
              materials={materials}
              price={price}
              onCancel={() => setShowInquiryForm(false)}
              onSubmit={handleSubmitInquiry}
            />
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Configurator;
