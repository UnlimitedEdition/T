import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, Quote, Verified } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useReviews } from "@/hooks/queries/useReviews";

const getInitials = (name: string): string =>
  name
    .split(" ")
    .map((w) => w.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

const renderStars = (rating: number) =>
  Array.from({ length: 5 }).map((_, i) => (
    <Star
      key={i}
      aria-hidden="true"
      className={`w-4 h-4 ${
        i < rating ? "text-yellow-400 fill-current" : "text-muted-foreground/30"
      }`}
    />
  ));

const Recenzije = () => {
  const { data: reviews, isLoading, isError } = useReviews({ limit: 6 });
  const list = reviews ?? [];
  const averageRating =
    list.length > 0 ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-20">
        <section className="py-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <Quote className="w-8 h-8 text-primary mr-3" aria-hidden="true" />
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground">
                Recenzije naših klijenata
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
              Pročitajte šta kažu naši zadovoljni klijenti o kvalitetu naših proizvoda i
              usluga
            </p>

            {!isLoading && list.length > 0 && (
              <div className="flex items-center justify-center gap-4 mb-8">
                <div className="flex items-center gap-1">
                  {renderStars(Math.round(averageRating))}
                </div>
                <span className="text-2xl font-bold text-primary">
                  {averageRating.toFixed(1)}
                </span>
                <span className="text-muted-foreground">
                  ({list.length}{" "}
                  {list.length === 1
                    ? "recenzija"
                    : list.length < 5
                      ? "recenzije"
                      : "recenzija"}
                  )
                </span>
              </div>
            )}
          </div>

          <div className="max-w-6xl mx-auto">
            {isError && (
              <p className="text-center text-destructive">
                Nije moguće učitati recenzije.
              </p>
            )}
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="shadow-elegant animate-pulse">
                    <CardContent className="p-6 space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-wood/20 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <div className="h-4 bg-gradient-wood/20 rounded w-3/4" />
                          <div className="h-3 bg-gradient-wood/10 rounded w-1/2" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-4 bg-gradient-wood/10 rounded w-full" />
                        <div className="h-4 bg-gradient-wood/10 rounded w-5/6" />
                        <div className="h-4 bg-gradient-wood/10 rounded w-4/6" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {list.map((review) => (
                  <Card
                    key={review.id}
                    className="shadow-elegant hover:shadow-glow transition-all duration-300"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="bg-gradient-wood text-primary font-semibold">
                            {getInitials(review.customer_name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-foreground">
                              {review.customer_name}
                            </h4>
                            {review.verified && (
                              <Badge variant="secondary" className="text-xs">
                                <Verified
                                  className="w-3 h-3 mr-1"
                                  aria-hidden="true"
                                />
                                Verifikovano
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1 mt-1">
                            {renderStars(review.rating)}
                          </div>
                        </div>
                      </div>

                      <div className="relative">
                        <Quote
                          className="absolute -top-2 -left-2 w-6 h-6 text-accent/30 transform rotate-180"
                          aria-hidden="true"
                        />
                        <p className="text-muted-foreground italic pl-4 mb-4 leading-relaxed">
                          “{review.comment}”
                        </p>
                      </div>

                      {review.photo_url && (
                        <div className="mt-4">
                          <img
                            src={review.photo_url}
                            alt="Fotografija rada"
                            className="w-full h-32 object-cover rounded-lg border border-border/50"
                          />
                        </div>
                      )}

                      <div className="mt-4 pt-4 border-t border-border/50">
                        <span className="text-xs text-muted-foreground">
                          {new Date(review.created_at).toLocaleDateString("sr-RS", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Recenzije;
