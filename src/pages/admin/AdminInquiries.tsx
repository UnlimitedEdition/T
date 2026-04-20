import { useEffect, useState } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  getInquiries,
  updateInquiryStatus,
  type Inquiry,
  type InquiryStatus,
} from "@/lib/supabase";

const STATUSES: ReadonlyArray<{ value: InquiryStatus; label: string }> = [
  { value: "pending", label: "Na čekanju" },
  { value: "accepted", label: "Prihvaćeno" },
  { value: "in_progress", label: "Radi se" },
  { value: "shipped", label: "Poslato" },
  { value: "completed", label: "Završeno" },
  { value: "rejected", label: "Odbijeno" },
];

function formatModel(model: Inquiry["model_type"]): string {
  switch (model) {
    case "single":
      return "Jednostrano";
    case "double":
      return "Dvostrano";
    case "3d_letters":
      return "3D slova";
    default:
      return "–";
  }
}

export default function AdminInquiries() {
  const { toast } = useToast();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);

  useEffect(() => {
    void load();
  }, []);

  const load = async () => {
    try {
      setInquiries(await getInquiries());
    } catch {
      toast({
        title: "Greška",
        description: "Nije moguće učitati upite.",
        variant: "destructive",
      });
    }
  };

  const handleStatusChange = async (id: number, status: InquiryStatus) => {
    try {
      await updateInquiryStatus(id, status);
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      toast({ title: "Status ažuriran" });
    } catch {
      toast({
        title: "Greška",
        description: "Status nije ažuriran.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Upiti</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Klijent</TableHead>
            <TableHead>Kontakt</TableHead>
            <TableHead>Detalji porudžbine</TableHead>
            <TableHead>Poruka</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inquiries.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                Nema upita
              </TableCell>
            </TableRow>
          ) : (
            inquiries.map((i) => (
              <TableRow key={i.id}>
                <TableCell>
                  <div className="font-medium">{i.customer_name}</div>
                  <div className="text-sm text-muted-foreground">
                    {i.created_at.split("T")[0]}
                  </div>
                </TableCell>
                <TableCell>
                  <div>{i.customer_email}</div>
                  <div>{i.customer_phone ?? "–"}</div>
                </TableCell>
                <TableCell>
                  <Card className="bg-secondary/20 p-3 text-xs">
                    <CardContent className="p-0 space-y-1">
                      <div>
                        <strong>Materijal:</strong> {i.materials?.name ?? "Nepoznat"}
                      </div>
                      <div>
                        <strong>Dimenzije:</strong> {i.width_mm} × {i.height_mm} mm
                      </div>
                      <div>
                        <strong>Model:</strong> {formatModel(i.model_type)}
                      </div>
                      <div>
                        <strong>LED:</strong>{" "}
                        {i.has_led ? (i.led_type ?? "Da") : "Ne"}
                      </div>
                      {i.calculated_price != null && (
                        <div>
                          <strong>Cena:</strong> {i.calculated_price} RSD
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TableCell>
                <TableCell>
                  <div className="max-w-xs whitespace-pre-line text-sm">
                    {i.message ?? "–"}
                  </div>
                </TableCell>
                <TableCell>
                  <Select
                    value={i.status}
                    onValueChange={(v) => handleStatusChange(i.id, v as InquiryStatus)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
