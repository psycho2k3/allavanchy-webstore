import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import useCart from '../../hooks/useCart.js';
import useWishlist from '../../hooks/useWishlist.js';
import { getImageUrl } from '../../services/mediaService.js';
import { formatMoney } from '../../utils/money.js';

function normalizePrice(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === 'string') {
    const cleaned = Number(value.replace(/[^0-9.-]+/g, ''));
    return Number.isFinite(cleaned) ? cleaned : 0;
  }

  return 0;
}

function ProductCard({
  product = {},
  onFavorite,
}) {
  const { requireAuth } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { currency } = useCart();

  const {
    id,
    image,
    name = 'Product Name',
    category = 'Category',
    price = 0,
  } = product;

  const formattedPrice = formatMoney(normalizePrice(price), currency);

  const handleFavorite = (event) => {
    // Prevent the wishlist button from opening the product page.
    event.preventDefault();
    event.stopPropagation();

    requireAuth(() => {
      if (onFavorite) {
        onFavorite(product);
        return;
      }

      toggleWishlist(product);
    });
  };

  const favorited = id ? isInWishlist(id) : false;

  return (
    <motion.article
      className="av-product-card flex flex-col"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{
        once: true,
        margin: '-60px',
      }}
      transition={{
        duration: 0.55,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link
        to={id ? `/products/${id}` : '/shop'}
        className="block focus:outline-none focus-visible:ring-1 focus-visible:ring-allavanchy-ink"
        aria-label={`View ${name}`}
      >
        {/* Product image */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-allavanchy-mist">
          {image ? (
            <img
              src={getImageUrl(image, {
                width: 700,
              })}
              alt={name}
              className="h-full w-full object-contain object-center p-3 sm:p-4"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div
              className="h-full w-full bg-allavanchy-mist"
              aria-hidden="true"
            />
          )}

          {/* Wishlist */}
          <motion.button
            type="button"
            aria-label={
              favorited
                ? `Remove ${name} from favorites`
                : `Add ${name} to favorites`
            }
            aria-pressed={favorited}
            onClick={handleFavorite}
            whileTap={{ scale: 0.9 }}
            className={`absolute right-2.5 top-2.5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-allavanchy-ivory/95 shadow-luxury-soft backdrop-blur-sm transition duration-300 ease-luxury hover:bg-allavanchy-ink hover:text-allavanchy-ivory focus:outline-none focus-visible:ring-1 focus-visible:ring-allavanchy-ink sm:right-3 sm:top-3 ${
              favorited ? 'text-red-500' : 'text-allavanchy-ink'
            }`}
          >
            <Heart
              aria-hidden="true"
              size={17}
              strokeWidth={1.5}
              fill={favorited ? 'currentColor' : 'none'}
            />
          </motion.button>
        </div>

        {/* Product information */}
        <div className="pt-3.5 sm:pt-4">
          <p className="av-caption truncate text-[11px] uppercase tracking-[0.14em] text-allavanchy-graphite">
            {category}
          </p>

          {/* Baseline-aligned on desktop; stacked cleanly on narrow screens. */}
          <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <h3 className="min-w-0 flex-1 break-words text-xs font-medium uppercase tracking-luxury text-allavanchy-ink sm:text-[13px] sm:leading-snug">
              {name}
            </h3>

            <p className="shrink-0 text-sm font-normal tabular-nums text-allavanchy-ink/90">
              {formattedPrice}
            </p>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export default ProductCard;