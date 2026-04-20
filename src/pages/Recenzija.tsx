import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Star, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { submitReview } from "@/lib/supabase";
import { UploadError, uploadPublicImage } from "@/lib/storage";

const Recenzija = () => {
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim() || rating < 1 || rating > 5) {
      toast({
        title: "Greška",
        description: "Popunite sva obavezna polja i izaberite ocenu.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      let photoUrl: string | null = null;
      if (photo) photoUrl = await uploadPublicImage("reviews", photo, "review");

      await submitReview({
        customer_name: name.trim(),
        rating,
        comment: comment.trim(),
        photo_url: photoUrl,
      });

      toast({
        title: "Hvala na recenziji!",
        description: "Recenzija je primljena i čeka verifikaciju.",
      });
      setName("");
      setRating(0);
      setComment("");
      setPhoto(null);
    } catch (error) {
      const message =
        error instanceof UploadError
          ? error.message
          : "Došlo je do greške. Pokušajte ponovo.";
      toast({ title: "Greška", description: message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-20 max-w-lg">
        <h1 className="text-3xl font-bold mb-6 text-foreground">Ocenite naš rad</h1>
        <p className="text-muted-foreground mb-6">
          Vaše mišljenje nam pomaže da poboljšamo usluge. Hvala što delite svoje iskustvo!
        </p>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="space-y-2">
            <Label htmlFor="review-name">Ime i prezime *</Label>
            <Input
              id="review-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Vaše ime i prezime"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Ocena *</Label>
            <div className="flex gap-1" role="radiogroup" aria-label="Ocena">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={star === rating}
                  aria-label={`${star} zvezdic${star === 1 ? "a" : "e"}`}
                  onClick={() => setRating(star)}
                  className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= rating
                        ? "text-yellow-400 fill-current"
                        : "text-muted-foreground hover:text-yellow-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="review-comment">Komentar *</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Opišite svoje iskustvo sa našim proizvodima i uslugama..."
              className="min-h-[100px]"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="review-photo">Slika rada (opcionalno)</Label>
            <Input
              id="review-photo"
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Slanje...
              </>
            ) : (
              "Pošalji recenziju"
            )}
          </Button>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default Recenzija;
