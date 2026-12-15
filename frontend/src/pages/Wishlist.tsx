import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Trash2 } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { AccountSidebar } from "@/components/layout/AccountSidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";
import api from "@/lib/api";

interface WishlistProduct {
  _id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
}

const Wishlist = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();
  const [items, setItems] = useState<WishlistProduct[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchWishlist = async () => {
      if (!isAuthenticated) return;
      try {
        const { data } = await api.get("/auth/wishlist");
        setItems(data.wishlist || []);
      } catch {
        toast({
          title: "Error",
          description: "Failed to load wishlist.",
          variant: "destructive",
        });
      } finally {
        setFetching(false);
      }
    };
    if (!loading && isAuthenticated) {
      fetchWishlist();
    }
  }, [isAuthenticated, loading]);

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto py-20 text-center">Loading...</div>
      </Layout>
    );
  }

  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  const handleRemove = async (productId: string) => {
    try {
      const { data } = await api.post(`/auth/wishlist/${productId}`);
      setItems(data.wishlist || []);
      toast({
        title: "Removed",
        description: "Item removed from your wishlist.",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to remove item.",
        variant: "destructive",
      });
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Account</h1>

        <div className="grid lg:grid-cols-4 gap-8">
          <AccountSidebar />

          <div className="lg:col-span-3">
            <div className="bg-secondary p-6 md:p-8">
              <div className="flex items-center gap-2 mb-6">
                <Heart className="h-5 w-5" />
                <h2 className="text-xl font-bold">My Wishlist</h2>
              </div>

              {fetching ? (
                <p className="text-sm text-muted-foreground">Loading wishlist...</p>
              ) : items.length === 0 ? (
                <div className="text-center py-8 space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Your wishlist is empty.
                  </p>
                  <Button asChild variant="outline">
                    <Link to="/shop">Browse Sneakers</Link>
                  </Button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((item) => (
                    <div
                      key={item._id}
                      className="bg-background border border-border overflow-hidden flex flex-col"
                    >
                      <Link to={`/product/${item._id}`} className="aspect-square bg-secondary overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </Link>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground">{item.brand}</p>
                          <Link
                            to={`/product/${item._id}`}
                            className="font-medium text-sm hover:underline line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <p className="font-bold text-sm mt-1">${item.price}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button asChild size="sm" className="flex-1">
                            <Link to={`/product/${item._id}`}>View</Link>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => handleRemove(item._id)}
                            title="Remove from wishlist"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Wishlist;
