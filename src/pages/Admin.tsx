import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdminSidebar from "@/components/AdminSidebar";

const Admin = () => (
  <div className="min-h-screen bg-background flex">
    <AdminSidebar />
    <div className="flex-1">
      <Header />
      <main className="container mx-auto px-4 py-20">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Dobrodošli u Admin Panel</h1>
          <p className="text-muted-foreground mt-2">Izaberite opciju iz menija.</p>
        </div>
      </main>
      <Footer />
    </div>
  </div>
);

export default Admin;
