import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useReviews } from "@/hooks/queries/useReviews";
import { useDeleteReview, useUpdateReview } from "@/hooks/mutations/useReviewMutations";

export default function AdminReviews() {
  const { toast } = useToast();
  const { data: reviews, isLoading, isError } = useReviews({ verifiedOnly: false });
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();

  const handleToggle = (id: number, verified: boolean) => {
    updateReview.mutate(
      { id, patch: { verified } },
      {
        onSuccess: () => toast({ title: "Recenzija ažurirana" }),
        onError: () => toast({ title: "Greška", variant: "destructive" }),
      },
    );
  };

  const handleDelete = (id: number) => {
    if (!window.confirm("Obrisati recenziju?")) return;
    deleteReview.mutate(id, {
      onSuccess: () => toast({ title: "Recenzija obrisana" }),
      onError: () => toast({ title: "Greška pri brisanju", variant: "destructive" }),
    });
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Recenzije</h2>
      {isLoading && <p className="text-muted-foreground">Učitavanje...</p>}
      {isError && <p className="text-destructive">Greška pri učitavanju recenzija.</p>}
      <div className="space-y-4">
        {reviews?.map((r) => (
          <div
            key={r.id}
            className="border p-4 rounded-lg flex items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <h4 className="font-medium">
                {r.customer_name}{" "}
                <span aria-label={`${r.rating} od 5 zvezdica`}>★{r.rating}</span>
              </h4>
              <p className="text-sm text-muted-foreground line-clamp-2">{r.comment}</p>
              {r.photo_url && (
                <img
                  src={r.photo_url}
                  alt={`Slika uz recenziju korisnika ${r.customer_name}`}
                  className="w-20 h-20 object-cover rounded mt-2"
                />
              )}
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-sm">Prikaži</span>
                <Switch
                  checked={r.verified}
                  onCheckedChange={(v) => handleToggle(r.id, v)}
                  aria-label="Prikaži javno"
                />
              </div>
              <Button size="sm" variant="destructive" onClick={() => handleDelete(r.id)}>
                Obriši
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
