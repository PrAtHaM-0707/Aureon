// src/pages/ProductDetail.tsx
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, Heart, Truck, RotateCcw, Shield, Minus, Plus, Star } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import ProductCard from '@/components/product/ProductCard';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useProducts, Product } from '@/context/ProductContext';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

interface ReviewItem {
  _id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProduct, products } = useProducts();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [visibleReviewsCount, setVisibleReviewsCount] = useState(5);

  const fetchReviews = useCallback(async (productId: string) => {
    try {
      const { data } = await api.get(`/products/${productId}/reviews`);
      setReviews(data.reviews || []);
      setAverageRating(data.averageRating || 0);
      setReviewCount(data.count || 0);
    } catch {
      // Ignore review fetch errors silently
    }
  }, []);

  useEffect(() => {
    const loadProduct = async () => {
      if (id) {
        setLoading(true);
        setSelectedImage(0);
        setSelectedSize(null);
        const fetched = await getProduct(id);
        setProduct(fetched);
        setLoading(false);
        fetchReviews(id);
      }
    };
    loadProduct();
  }, [id, getProduct, fetchReviews]);

  useEffect(() => {
    const checkWishlist = async () => {
      if (!isAuthenticated || !id) {
        setInWishlist(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/wishlist');
        const ids = (data.wishlist || []).map((item: { _id: string }) => item._id);
        setInWishlist(ids.includes(id));
      } catch {
        setInWishlist(false);
      }
    };
    checkWishlist();
  }, [isAuthenticated, id]);

  if (loading) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-muted-foreground">
          Loading product...
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="max-w-6xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <Button asChild>
            <Link to="/shop">Back to Shop</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const relatedProducts = products
    .filter((p) => p._id !== product._id && (p.brand === product.brand || p.category === product.category))
    .slice(0, 4);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast({
        title: 'Please sign in',
        description: 'You need to be logged in to add items to your bag.',
        variant: 'destructive',
      });
      navigate('/login');
      return;
    }

    if (!selectedSize) {
      toast({
        title: 'Please select a size',
        description: 'Choose your US shoe size before adding to bag.',
        variant: 'destructive',
      });
      return;
    }

    addToCart(product, selectedSize, quantity);
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast({
        title: 'Please sign in',
        description: 'Sign in to save items to your wishlist.',
        variant: 'destructive',
      });
      navigate('/login');
      return;
    }

    setWishlistLoading(true);
    try {
      const { data } = await api.post(`/auth/wishlist/${product._id}`);
      setInWishlist(data.inWishlist);
      toast({
        title: data.inWishlist ? 'Added to wishlist' : 'Removed from wishlist',
        description: data.inWishlist
          ? `${product.name} saved to your wishlist.`
          : `${product.name} removed from your wishlist.`,
      });
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to update wishlist.',
        variant: 'destructive',
      });
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim() || reviewComment.trim().length < 3) {
      toast({
        title: 'Review too short',
        description: 'Please write at least 3 characters.',
        variant: 'destructive',
      });
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewComment('');
      setReviewRating(5);
      await fetchReviews(product._id);
      toast({
        title: 'Review submitted',
        description: 'Thank you for your feedback!',
      });
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to submit review';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-10 items-start">
          {/* Images */}
          <div className="space-y-3">
            <div className="aspect-square max-h-[460px] w-full bg-secondary overflow-hidden">
              <img
                src={product.images?.[selectedImage] || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-16 h-16 shrink-0 bg-secondary overflow-hidden border-2 transition-colors ${
                      selectedImage === index ? 'border-foreground' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1">
                {product.brand} &middot; {product.category}
              </p>
              <h1 className="text-2xl lg:text-3xl font-bold tracking-tight mb-2">
                {product.name}
              </h1>

              {/* Rating summary */}
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= Math.round(averageRating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground/40'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">
                  {reviewCount > 0
                    ? `${averageRating} (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})`
                    : 'No reviews yet'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xl font-bold">${product.price}</span>
                {product.originalPrice && (
                  <span className="text-base text-muted-foreground line-through">
                    ${product.originalPrice}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed">
              {product.description}
            </p>

            {/* Size Selection */}
            <div>
              <span className="block text-sm font-medium mb-2.5">Select Size (US)</span>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 text-sm border transition-colors ${
                      selectedSize === size
                        ? 'border-foreground bg-foreground text-background font-medium'
                        : 'border-border hover:border-foreground'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div>
              <span className="block text-sm font-medium mb-2">Quantity</span>
              <div className="inline-flex items-center border border-border">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2.5 hover:bg-secondary transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="px-5 text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2.5 hover:bg-secondary transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <Button onClick={handleAddToCart} className="flex-1">
                Add to Bag
              </Button>
              <Button
                variant={inWishlist ? 'default' : 'outline'}
                size="icon"
                onClick={handleToggleWishlist}
                disabled={wishlistLoading}
                title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`h-4 w-4 ${inWishlist ? 'fill-current' : ''}`} />
              </Button>
            </div>

            {/* Benefits */}
            <div className="border-t border-border pt-4 space-y-2.5">
              <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                <Truck className="h-4 w-4 shrink-0" />
                <span>Free express shipping on orders over $150</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span>30-day free returns &amp; exchanges</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                <Shield className="h-4 w-4 shrink-0" />
                <span>100% authentic guaranteed</span>
              </div>
            </div>

            {/* Features */}
            {product.features && product.features.length > 0 && (
              <div className="border-t border-border pt-4">
                <h3 className="text-sm font-medium mb-2">Features</h3>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {product.features.map((feature, index) => (
                    <li key={index}>• {feature}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Ratings & Reviews */}
        <section className="mt-14 pt-8 border-t border-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-xl font-bold">Ratings &amp; Reviews</h2>
              <p className="text-sm text-muted-foreground">
                {reviewCount > 0
                  ? `${averageRating} out of 5 based on ${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`
                  : 'Be the first to review this product'}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Write a Review (Logged-in only) */}
            <div className="md:col-span-1">
              {isAuthenticated ? (
                <form onSubmit={handleSubmitReview} className="bg-secondary p-5 space-y-4">
                  <h3 className="font-semibold text-sm">Write a Review</h3>
                  <div>
                    <span className="block text-xs text-muted-foreground mb-1.5">
                      Your Rating
                    </span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-0.5"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= reviewRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-muted-foreground/40'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1.5">
                      Your Review
                    </label>
                    <Textarea
                      placeholder="Share your thoughts on fit, comfort, and quality..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={3}
                      maxLength={1000}
                      required
                    />
                  </div>
                  <Button type="submit" size="sm" className="w-full" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </Button>
                </form>
              ) : (
                <div className="bg-secondary p-5 space-y-3">
                  <h3 className="font-semibold text-sm">Want to leave a review?</h3>
                  <p className="text-xs text-muted-foreground">
                    Sign in to your account to rate and review this product.
                  </p>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link to="/login">Sign In to Review</Link>
                  </Button>
                </div>
              )}
            </div>

            {/* Reviews List */}
            <div className="md:col-span-2 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No reviews yet.
                </p>
              ) : (
                <>
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                    {reviews.slice(0, visibleReviewsCount).map((rev) => (
                      <div key={rev._id} className="border border-border p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">{rev.userName}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3.5 w-3.5 ${
                                star <= rev.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-muted-foreground/40'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-muted-foreground break-words">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                  {reviews.length > visibleReviewsCount && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setVisibleReviewsCount((c) => c + 5)}
                    >
                      Show more reviews ({reviews.length - visibleReviewsCount} remaining)
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 pt-8 border-t border-border">
            <h2 className="text-xl font-bold mb-6">You Might Also Like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
};

export default ProductDetail;
