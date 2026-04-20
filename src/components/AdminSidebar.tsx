import { NavLink, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/admin/inquiries", label: "Upiti" },
  { to: "/admin/materials", label: "Materijali" },
  { to: "/admin/works", label: "Galerija radova" },
  { to: "/admin/reviews", label: "Recenzije" },
  { to: "/admin/faq", label: "FAQ" },
  { to: "/admin/pricing", label: "Cene" },
] as const;

const AdminSidebar = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Odjava nije uspela",
        description: error.message,
        variant: "destructive",
      });
      return;
    }
    toast({ title: "Odjavljeni ste" });
    navigate("/admin");
  };

  return (
    <aside
      className="w-64 bg-card border-r h-screen fixed flex flex-col"
      aria-label="Admin navigation"
    >
      <div className="p-6">
        <h2 className="text-xl font-bold">Admin Panel</h2>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "block px-4 py-2 text-sm rounded transition-colors",
                isActive ? "bg-muted font-medium" : "hover:bg-muted",
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t">
        <Button variant="outline" className="w-full" onClick={handleLogout}>
          Odjavi se
        </Button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
