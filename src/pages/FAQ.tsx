import { useMemo, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HelpCircle, MessageCircle } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useFAQs } from "@/hooks/queries/useFAQs";

const CATEGORY_LABELS: Record<string, string> = {
  all: "Svi",
  opšte: "Opšte",
  materijali: "Materijali",
  tehnički: "Tehnički",
  personalizacija: "Personalizacija",
  cene: "Cene",
};

const getCategoryLabel = (c: string): string => CATEGORY_LABELS[c] ?? c;

const FAQ = () => {
  const { data: faqs, isLoading, isError } = useFAQs();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = useMemo(
    () => ["all", ...Array.from(new Set((faqs ?? []).map((f) => f.category)))],
    [faqs],
  );

  const filteredFaqs = useMemo(() => {
    if (!faqs) return [];
    return selectedCategory === "all"
      ? faqs
      : faqs.filter((f) => f.category === selectedCategory);
  }, [faqs, selectedCategory]);

  return (
    <>
      <Header />
      <main className="min-h-screen">
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center mb-4">
                <HelpCircle className="w-8 h-8 text-primary mr-3" aria-hidden="true" />
                <h1 className="text-3xl lg:text-4xl font-bold text-foreground">
                  Često postavljana pitanja
                </h1>
              </div>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Pronađite odgovore na najčešće postavljena pitanja o našim proizvodima i
                uslugama
              </p>
            </div>

            <div className="flex justify-center mb-8">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Badge
                    key={category}
                    variant={selectedCategory === category ? "default" : "secondary"}
                    className="cursor-pointer px-4 py-2 text-sm transition-all hover:shadow-elegant"
                    onClick={() => setSelectedCategory(category)}
                  >
                    {getCategoryLabel(category)}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="max-w-4xl mx-auto">
              {isLoading ? (
                <Card className="shadow-elegant">
                  <CardContent className="p-8">
                    <div className="space-y-4 animate-pulse">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="space-y-2">
                          <div className="h-6 bg-gradient-wood/20 rounded w-3/4" />
                          <div className="h-4 bg-gradient-wood/10 rounded w-full" />
                          <div className="h-4 bg-gradient-wood/10 rounded w-5/6" />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : isError ? (
                <Card className="shadow-elegant">
                  <CardContent className="p-8 text-center text-destructive">
                    Nije moguće učitati pitanja.
                  </CardContent>
                </Card>
              ) : filteredFaqs.length === 0 ? (
                <Card className="shadow-elegant">
                  <CardContent className="p-8 text-center">
                    <HelpCircle
                      className="w-16 h-16 text-muted-foreground mx-auto mb-4"
                      aria-hidden="true"
                    />
                    <p className="text-muted-foreground">Nema pitanja u ovoj kategoriji.</p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="shadow-elegant">
                  <CardContent className="p-8">
                    <Accordion type="single" collapsible className="w-full space-y-4">
                      {filteredFaqs.map((faq) => (
                        <AccordionItem
                          key={faq.id}
                          value={faq.id.toString()}
                          className="border border-border/50 rounded-lg px-6 py-2 transition-all hover:border-primary/30"
                        >
                          <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline hover:text-primary transition-colors">
                            <div className="flex items-center">
                              <MessageCircle
                                className="w-5 h-5 mr-3 text-accent"
                                aria-hidden="true"
                              />
                              {faq.question}
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="text-muted-foreground pt-4 pb-2 ml-8">
                            <p>{faq.answer}</p>
                            {faq.category && (
                              <Badge variant="outline" className="mt-3">
                                {getCategoryLabel(faq.category)}
                              </Badge>
                            )}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default FAQ;
