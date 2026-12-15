import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Plus, Pencil, Trash2, Home, Briefcase } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { AccountSidebar } from "@/components/layout/AccountSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth, UserAddress } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { AxiosError } from "axios";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

const emptyAddress: UserAddress = {
  name: "",
  phone: "",
  pincode: "",
  address: "",
  city: "",
  state: "",
  type: "Home",
};

const Addresses = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, updateProfile, loading } = useAuth();

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<UserAddress>(emptyAddress);
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    if (user) {
      setAddresses(user.addresses || []);
    }
  }, [user]);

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

  const extractError = (err: unknown, fallback: string) => {
    if (err instanceof AxiosError) {
      return (
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.message ||
        fallback
      );
    }
    return fallback;
  };

  const persistAddresses = async (nextAddresses: UserAddress[], successMsg: string) => {
    setSavingAddress(true);
    try {
      const res = await api.patch("/auth/update-profile", {
        addresses: nextAddresses,
      });
      updateProfile(res.data.user);
      setAddresses(res.data.user.addresses || nextAddresses);
      setIsAddingAddress(false);
      setEditingAddressIndex(null);
      setAddressForm(emptyAddress);
      toast({
        title: "Saved",
        description: successMsg,
      });
    } catch (err: unknown) {
      toast({
        title: "Error",
        description: extractError(err, "Failed to save address"),
        variant: "destructive",
      });
    } finally {
      setSavingAddress(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!/^[0-9]{10}$/.test(addressForm.phone.trim())) {
      toast({
        title: "Invalid Mobile Number",
        description: "Address mobile number must be 10 digits.",
        variant: "destructive",
      });
      return;
    }

    if (!/^[0-9]{6}$/.test(addressForm.pincode.trim())) {
      toast({
        title: "Invalid Pincode",
        description: "Pincode must be 6 digits.",
        variant: "destructive",
      });
      return;
    }

    if (!addressForm.state) {
      toast({
        title: "State Required",
        description: "Please select a state.",
        variant: "destructive",
      });
      return;
    }

    const cleaned: UserAddress = {
      name: addressForm.name.trim(),
      phone: addressForm.phone.trim(),
      pincode: addressForm.pincode.trim(),
      address: addressForm.address.trim(),
      city: addressForm.city.trim(),
      state: addressForm.state,
      type: addressForm.type,
      isDefault:
        editingAddressIndex !== null
          ? Boolean(addresses[editingAddressIndex]?.isDefault)
          : addresses.length === 0,
    };

    if (editingAddressIndex !== null) {
      const updated = addresses.map((addr, idx) =>
        idx === editingAddressIndex ? cleaned : addr
      );
      await persistAddresses(updated, "Address updated successfully.");
    } else {
      if (addresses.length >= 3) {
        toast({
          title: "Limit Reached",
          description: "You can save up to 3 addresses.",
          variant: "destructive",
        });
        return;
      }
      await persistAddresses([...addresses, cleaned], "Address added successfully.");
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
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Saved Addresses
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    {addresses.length} of 3 addresses saved
                  </p>
                </div>
                {!isAddingAddress &&
                  editingAddressIndex === null &&
                  addresses.length < 3 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAddressForm(emptyAddress);
                        setIsAddingAddress(true);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Address
                    </Button>
                  )}
              </div>

              {(isAddingAddress || editingAddressIndex !== null) && (
                <form onSubmit={handleSaveAddress} className="space-y-4 mb-6 pb-6 border-b border-border">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">Full Name</label>
                      <Input
                        placeholder="Recipient name"
                        value={addressForm.name}
                        onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Mobile Number</label>
                      <Input
                        type="tel"
                        placeholder="10-digit number"
                        maxLength={10}
                        value={addressForm.phone}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, phone: e.target.value.replace(/\D/g, "") })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">Pincode</label>
                      <Input
                        placeholder="6-digit pincode"
                        maxLength={6}
                        value={addressForm.pincode}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, pincode: e.target.value.replace(/\D/g, "") })
                        }
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">City / District / Town</label>
                      <Input
                        placeholder="City / District / Town"
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Address (Area and Street)</label>
                    <Input
                      placeholder="House no., Building, Street, Area"
                      value={addressForm.address}
                      onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">State</label>
                      <select
                        value={addressForm.state}
                        onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                        required
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="">Select state</option>
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Address Type</label>
                      <div className="flex gap-2 h-10">
                        <Button
                          type="button"
                          variant={addressForm.type === "Home" ? "default" : "outline"}
                          className="flex-1"
                          onClick={() => setAddressForm({ ...addressForm, type: "Home" })}
                        >
                          <Home className="h-4 w-4 mr-1.5" />
                          Home
                        </Button>
                        <Button
                          type="button"
                          variant={addressForm.type === "Work" ? "default" : "outline"}
                          className="flex-1"
                          onClick={() => setAddressForm({ ...addressForm, type: "Work" })}
                        >
                          <Briefcase className="h-4 w-4 mr-1.5" />
                          Work
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button type="submit" disabled={savingAddress}>
                      {savingAddress ? "Saving..." : "Save"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsAddingAddress(false);
                        setEditingAddressIndex(null);
                        setAddressForm(emptyAddress);
                      }}
                      disabled={savingAddress}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}

              {addresses.length === 0 && !isAddingAddress ? (
                <p className="text-sm text-muted-foreground">
                  No addresses saved yet. Add up to 3 delivery addresses.
                </p>
              ) : (
                <div className="space-y-4">
                  {addresses.map((addr, index) => (
                    <div
                      key={addr._id || index}
                      className="p-4 bg-background border border-border flex justify-between items-start gap-4"
                    >
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold">{addr.name}</span>
                          <span className="text-xs px-2 py-0.5 bg-secondary font-medium">
                            {addr.type}
                          </span>
                          {addr.isDefault && (
                            <span className="text-xs px-2 py-0.5 bg-foreground text-background font-medium">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-muted-foreground">{addr.phone}</p>
                        <p>
                          {addr.address}, {addr.city}, {addr.state} -{" "}
                          <span className="font-medium">{addr.pincode}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {!addr.isDefault && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              persistAddresses(
                                addresses.map((a, idx) => ({
                                  ...a,
                                  isDefault: idx === index,
                                })),
                                "Default address updated."
                              )
                            }
                          >
                            Set Default
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setAddressForm({ ...addresses[index] });
                            setEditingAddressIndex(index);
                            setIsAddingAddress(false);
                          }}
                          title="Edit address"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            persistAddresses(
                              addresses.filter((_, idx) => idx !== index),
                              "Address removed."
                            )
                          }
                          title="Delete address"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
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

export default Addresses;
