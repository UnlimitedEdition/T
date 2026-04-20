import { useState, type ChangeEvent, type FormEvent } from "react";
import { submitInquiry } from "@/lib/supabase";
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

interface FormState {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const emptyForm: FormState = { name: "", email: "", phone: "", message: "" };

const Kontakt = () => {
  const [formData, setFormData] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitInquiry({
        customer_name: formData.name.trim(),
        customer_email: formData.email.trim(),
        customer_phone: formData.phone.trim() || null,
        material_id: null,
        width_mm: null,
        height_mm: null,
        model_type: null,
        has_led: false,
        led_type: null,
        calculated_price: null,
        message: formData.message.trim() || null,
        attachment_url: null,
      });

      toast({
        title: "Poruka poslata!",
        description: "Kontaktiraćemo vas u najkraćem mogućem roku.",
      });
      setFormData(emptyForm);
    } catch {
      toast({
        title: "Greška",
        description: "Nije moguće poslati poruku. Pokušajte kasnije.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Ime i prezime *</Label>
                    <Input
                      id="name"
                      name="name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="Vaše ime"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefon</Label>
                    <Input
                      id="phone"
                      name="phone"
                      autoComplete="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+381 60 123 4567"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email adresa *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="vasa@email.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Poruka *</Label>
                  <Textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    placeholder="Opišite vašu ideju, dimenzije table, materijal koji preferirate..."
                  />
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Slanje...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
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
                <div className="flex items-start space-x-4">
                  <Phone className="w-5 h-5 text-primary mt-1" aria-hidden="true" />
                  <div>
                    <h4 className="font-semibold mb-1">Telefon</h4>
                    <p className="text-muted-foreground">+381 69 334 9457</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Radnim danima 8:00 - 17:00
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <Mail className="w-5 h-5 text-primary mt-1" aria-hidden="true" />
                  <div>
                    <h4 className="font-semibold mb-1">Email</h4>
                    <p className="text-muted-foreground">laserwooooddesign@gmail.com</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Odgovaramo u roku od 24h
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <MapPin className="w-5 h-5 text-primary mt-1" aria-hidden="true" />
                  <div>
                    <h4 className="font-semibold mb-1">Adresa</h4>
                    <p className="text-muted-foreground">Pančevo, Srbija</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Tačna adresa na dogovoru
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <Clock className="w-5 h-5 text-primary mt-1" aria-hidden="true" />
                  <div>
                    <h4 className="font-semibold mb-1">Radno vreme</h4>
                    <p className="text-muted-foreground">Ponedeljak - Petak</p>
                    <p className="text-muted-foreground">8:00 - 17:00</p>
                  </div>
                </div>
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

export default Kontakt;
