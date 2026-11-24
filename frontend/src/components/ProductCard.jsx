import { Link } from 'react-router-dom'

export function inr(n) {
  return '₹' + Number(n).toLocaleString('en-IN')
}

export const PLACEHOLDER_IMG = 'https://placehold.co/600x600/F5F0E6/174D20?text=Kreya'

export default function ProductCard({ product }) {
  const discount = product.mrp && product.price < product.mrp
    ? Math.round((1 - product.price / product.mrp) * 100) : 0
  return (
    <Link to={`/products/${product.id}`} className="product-card">
      <div className="product-img">
        <img src={product.imageUrl || PLACEHOLDER_IMG} alt={product.name} loading="lazy"
             onError={e => { e.target.src = PLACEHOLDER_IMG }} />
        {discount > 0 && <span className="tag">{discount}% OFF</span>}
      </div>
      <div className="product-info">
        <span className="cat">{product.category?.name}</span>
        <h3>{product.name}</h3>
        <div className="price-row">
          <span className="price">{inr(product.price)}</span>
          {product.mrp > product.price && <span className="mrp">{inr(product.mrp)}</span>}
        </div>
        {product.stock === 0 && <span className="out-of-stock">Out of stock</span>}
      </div>
    </Link>
  )
}
