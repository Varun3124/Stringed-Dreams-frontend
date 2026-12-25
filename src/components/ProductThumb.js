import React, { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { imageUrl } from '../api/axios';

/* Admin product image: click to open the product, hover (or tab to it) to read its notes */
const ProductThumb = ({ product, className, disabled, onClick }) => {
  const [tipStyle, setTipStyle] = useState(null);
  const tipId = useId();

  // Fixed and rendered in <body>, because the products table clips its overflow
  const showNotes = (e) => {
    if (!product.notes) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const onRight = rect.left + rect.width / 2 < window.innerWidth / 2;
    const upperHalf = rect.top < window.innerHeight / 2;
    const room = (onRight ? window.innerWidth - rect.right : rect.left) - 20;
    if (room < 160) {
      // Too narrow beside the image (phones): go below or above it instead
      setTipStyle({
        left: 10,
        maxWidth: window.innerWidth - 20,
        ...(upperHalf ? { top: rect.bottom + 10 } : { bottom: window.innerHeight - rect.top + 10 })
      });
      return;
    }
    setTipStyle({
      ...(onRight ? { left: rect.right + 10 } : { right: window.innerWidth - rect.left + 10 }),
      ...(upperHalf ? { top: rect.top } : { bottom: window.innerHeight - rect.bottom }),
      maxWidth: Math.min(300, room)
    });
  };
  const hideNotes = () => setTipStyle(null);

  // The tooltip is fixed, so it would drift off its image while scrolling
  useEffect(() => {
    if (!tipStyle) return;
    const hide = () => setTipStyle(null);
    window.addEventListener('scroll', hide, true);
    return () => window.removeEventListener('scroll', hide, true);
  }, [tipStyle]);

  return (
    <button
      type="button"
      className="product-thumb-btn"
      disabled={disabled}
      onClick={() => { hideNotes(); onClick(product); }}
      onMouseEnter={showNotes}
      onMouseLeave={hideNotes}
      onPointerDown={hideNotes}
      onFocus={(e) => e.target.matches(':focus-visible') && showNotes(e)}
      onBlur={hideNotes}
      aria-label={`Open image and notes of ${product.name || 'untitled product'}`}
      aria-describedby={tipStyle ? tipId : undefined}
    >
      <img src={imageUrl(product.image)} alt="" className={className} loading="lazy" decoding="async" draggable={false} />
      {tipStyle && product.notes && createPortal(
        <div id={tipId} role="tooltip" className="notes-tooltip" style={tipStyle}>{product.notes}</div>,
        document.body
      )}
    </button>
  );
};

export default ProductThumb;
