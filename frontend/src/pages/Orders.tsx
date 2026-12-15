import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { AccountSidebar } from '@/components/layout/AccountSidebar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';

const statusColors: Record<string, string> = {
  pending: 'bg-muted text-muted-foreground',
  processing: 'bg-warning text-warning-foreground',
  shipped: 'bg-primary text-primary-foreground',
  delivered: 'bg-success text-success-foreground',
  cancelled: 'bg-destructive text-destructive-foreground'
};

const Orders = () => {
  const { orders, isAuthenticated, loading, refreshOrders } = useAuth();
  const [visibleCount, setVisibleCount] = useState(5);

  useEffect(() => {
    if (isAuthenticated) {
      refreshOrders();
    }
  }, [isAuthenticated]);

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <p>Loading orders...</p>
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <Package className="h-16 w-16 mx-auto mb-6 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-4">Sign in to view orders</h1>
          <p className="text-muted-foreground mb-8">
            You need to be signed in to view your order history.
          </p>
          <Button asChild size="lg">
            <Link to="/login">Sign In</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  if (orders.length === 0) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8">My Account</h1>
          <div className="grid lg:grid-cols-4 gap-8">
            <AccountSidebar />
            <div className="lg:col-span-3 bg-secondary p-12 text-center">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-bold mb-2">No orders yet</h2>
              <p className="text-muted-foreground mb-6 text-sm">
                When you place an order, it will appear here.
              </p>
              <Button asChild>
                <Link to="/shop">Start Shopping</Link>
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Account</h1>
        <div className="grid lg:grid-cols-4 gap-8">
          <AccountSidebar />
          <div className="lg:col-span-3 space-y-6">
            <h2 className="text-xl font-bold">Order History ({orders.length})</h2>
          {orders.slice(0, visibleCount).map((order) => (
            <div key={order._id} className="border border-border p-6 rounded-lg">
              <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
                <div>
                  <p className="text-sm text-muted-foreground">Order Number</p>
                  <p className="font-bold">{order.orderId || order._id}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="font-medium">
                    {new Date(order.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <span className={`inline-block px-3 py-1 text-xs font-semibold uppercase rounded-full ${statusColors[order.status] || 'bg-muted'}`}>
                    {order.status}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="font-bold">${order.total.toFixed(2)}</p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between gap-4 p-3 bg-secondary/50 rounded-md">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-secondary overflow-hidden rounded-md shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Size: {item.size} &middot; Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-muted-foreground">${item.price.toFixed(2)} each</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-border flex flex-col sm:flex-row justify-between gap-2 text-sm text-muted-foreground">
                <p>
                  <span className="font-medium text-foreground">Ships to:</span> {order.shippingAddress}
                </p>
                {order.paymentMethod && (
                  <p>
                    <span className="font-medium text-foreground">Payment:</span> {order.paymentMethod}
                    {order.paymentId ? ` (${order.paymentId})` : ''}
                  </p>
                )}
              </div>
            </div>
          ))}
          {orders.length > visibleCount && (
            <div className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setVisibleCount((c) => c + 5)}
              >
                Show more orders ({orders.length - visibleCount} remaining)
              </Button>
            </div>
          )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Orders;