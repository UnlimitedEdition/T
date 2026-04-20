import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Phone, Mail, MapPin, Clock, Send, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { useSubmitInquiry } from "@/hooks/mutations/useInquiryMutations";
import { contactSchema, type ContactFormValues } from "@/lib/validation";

const Kontakt = () => {
  const { toast } = useToast();
  const submitInquiry = useSubmitInquiry();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", message: "" },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await submitInquiry.mutateAsync({
        customer_name: values.name,
        customer_email: values.email,
        customer_phone: values.phone?.trim() || null,
        material_id: null,
        width_mm: null,
        height_mm: null,
        model_type: null,
        has_led: false,
        led_type: null,
        calculated_price: null,
        message: values.message,
        attachment_url: null,
      });
      toast({
        title: "Poruka poslata!",
        description: "Kontaktiraćemo vas u najkraćem mogućem roku.",
      });
      reset();
    } catch {
      toast({
        title: "Greška",
        description: "Nije moguće poslati poruku. Pokušajte kasnije.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
            Kontaktirajte nas
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Imate pitanja o našim uslugama? Želite da napravite jedinstvenu tablu?
            Kontaktirajte nas i ostvarite svoje ideje.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <Card>
            <CardHeader>
              <CardTitle>Pošaljite nam poruku</CardTitle>
              <CardDescription>
                Popunite formu ispod i mi ćemo vam odgovoriti u najkraćem mogućem roku.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-6"
                noValidate
              >
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Ime i prezime *</Label>
                    <Input
                      id="name"
                      autoComplete="name"
                      aria-invalid={!!errors.name}
                      {...register("name")}
                    />
                    {errors.name && (
                      <p className="text-xs text-destructive">{errors.name.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefon</Label>
                    <Input
                      id="phone"
                      autoComplete="tel"
                      aria-invalid={!!errors.phone}
                      {...register("phone")}
                    />
                    {errors.phone && (
                      <p className="text-xs text-destructive">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email adresa *</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={!!errors.email}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Poruka *</Label>
                  <Textarea
                    id="message"
                    rows={6}
                    aria-invalid={!!errors.message}
                    {...register("message")}
                  />
                  {errors.message && (
                    <p className="text-xs text-destructive">{errors.message.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                      Slanje...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" aria-hidden="true" />
                      Pošalji poruku
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Kontakt informacije</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <InfoItem icon={Phone} title="Telefon">
                  <p className="text-muted-foreground">+381 69 334 9457</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Radnim danima 8:00 - 17:00
                  </p>
                </InfoItem>
                <InfoItem icon={Mail} title="Email">
                  <p className="text-muted-foreground">laserwooooddesign@gmail.com</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Odgovaramo u roku od 24h
                  </p>
                </InfoItem>
                <InfoItem icon={MapPin} title="Adresa">
                  <p className="text-muted-foreground">Pančevo, Srbija</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Tačna adresa na dogovoru
                  </p>
                </InfoItem>
                <InfoItem icon={Clock} title="Radno vreme">
                  <p className="text-muted-foreground">Ponedeljak - Petak</p>
                  <p className="text-muted-foreground">8:00 - 17:00</p>
                </InfoItem>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Zašto odabrati nas?</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  {[
                    "Visokokvalitetno lasersko graviranje",
                    "Personalizovan pristup svakom klijentu",
                    "Brza dostava širom Srbije",
                    "Konkurentne cene i transparentnost",
                    "Garancija na sve naše proizvode",
                  ].map((item) => (
                    <li key={item} className="flex items-start space-x-2">
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

import type { LucideIcon } from "lucide-react";

interface InfoItemProps {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}

const InfoItem = ({ icon: Icon, title, children }: InfoItemProps) => (
  <div className="flex items-start space-x-4">
    <Icon className="w-5 h-5 text-primary mt-1" aria-hidden="true" />
    <div>
      <h4 className="font-semibold mb-1">{title}</h4>
      {children}
    </div>
  </div>
);

export default Kontakt;
