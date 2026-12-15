import { Link, useLocation, useNavigate } from "react-router-dom";
import { User, Package, MapPin, Heart, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";

const navItems = [
  { to: "/profile", label: "Profile", icon: User },
  { to: "/orders", label: "Orders", icon: Package },
  { to: "/addresses", label: "Addresses", icon: MapPin },
  { to: "/wishlist", label: "Wishlist", icon: Heart },
];

export const AccountSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast({
      title: "Signed out",
      description: "You've been successfully signed out.",
    });
    navigate("/");
  };

  return (
    <div className="lg:col-span-1">
      <nav className="space-y-2">
        {navItems.map(({ to, label, icon: Icon }) => {
          const isActive = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 p-3 transition-colors ${
                isActive ? "bg-secondary font-medium" : "hover:bg-secondary"
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 p-3 w-full text-left hover:bg-secondary transition-colors text-destructive"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </nav>
    </div>
  );
};
