import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Star, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { useSubmitReview } from "@/hooks/mutations/useReviewMutations";
import { UploadError, uploadPublicImage } from "@/lib/storage";
import { reviewSchema, type ReviewFormValues } from "@/lib/validation";

const Recenzija = () => {
  const { toast } = useToast();
  const submitReview = useSubmitReview();
  const [photo, setPhoto] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { customer_name: "", rating: 0, comment: "" },
  });

  const rating = watch("rating");

  const onSubmit = async (values: ReviewFormValues) => {
    try {
      let photoUrl: string | null = null;
      if (photo) {
        setUploading(true);
        photoUrl = await uploadPublicImage("reviews", photo, "review");
        setUploading(false);
      }
      await submitReview.mutateAsync({ ...values, photo_url: photoUrl });
      toast({
        title: "Hvala na recenziji!",
        description: "Recenzija je primljena i čeka verifikaciju.",
      });
      reset();
      setPhoto(null);
    } catch (error) {
      const message =
        error instanceof UploadError
          ? error.message
          : "Došlo je do greške. Pokušajte ponovo.";
      toast({ title: "Greška", description: message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-20 max-w-lg">
        <h1 className="text-3xl font-bold mb-6 text-foreground">Ocenite naš rad</h1>
        <p className="text-muted-foreground mb-6">
          Vaše mišljenje nam pomaže da poboljšamo usluge. Hvala što delite svoje
          iskustvo!
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <div className="space-y-2">
            <Label htmlFor="review-name">Ime i prezime *</Label>
            <Input
              id="review-name"
              aria-invalid={!!errors.customer_name}
              {...register("customer_name")}
            />
            {errors.customer_name && (
              <p className="text-xs text-destructive">{errors.customer_name.message}</p>
            )}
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
                  onClick={() =>
                    setValue("rating", star, { shouldValidate: true, shouldDirty: true })
                  }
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
            {errors.rating && (
              <p className="text-xs text-destructive">{errors.rating.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="review-comment">Komentar *</Label>
            <Textarea
              id="review-comment"
              className="min-h-[100px]"
              aria-invalid={!!errors.comment}
              {...register("comment")}
            />
            {errors.comment && (
              <p className="text-xs text-destructive">{errors.comment.message}</p>
            )}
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

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting || uploading}
          >
            {isSubmitting || uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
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
