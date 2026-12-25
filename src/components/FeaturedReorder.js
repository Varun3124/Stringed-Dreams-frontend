import React from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, rectSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FaGripVertical, FaTimes } from 'react-icons/fa';
import ProductThumb from './ProductThumb';
import { formatRupees } from './PriceRangeSlider';
import { getPricing } from '../utils/price';

const FeaturedCard = ({ product, position, disabled, onRemove, onImageClick }) => {
  const {
    attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging
  } = useSortable({ id: product._id, disabled });
  const name = product.name || 'Untitled product';

  // A mouse can drag the whole card. Touch and keyboard use the grip, so the page still scrolls.
  return (
    <li
      ref={setNodeRef}
      className={`featured-card ${isDragging ? 'dragging' : ''}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...listeners}
    >
      <ProductThumb product={product} className="featured-card-image" disabled={disabled} onClick={onImageClick} />
      <span className="featured-card-position">{position}</span>
      <button
        type="button"
        className="featured-card-remove"
        disabled={disabled}
        onClick={() => onRemove(product)}
        title="Remove from featured"
        aria-label={`Remove ${name} from featured`}
      >
        <FaTimes />
      </button>
      <div className="featured-card-footer">
        <div className="featured-card-text">
          <div className="featured-card-name" title={name}>{name}</div>
          {product.stock > 0
            ? <div className="featured-card-price">{formatRupees(getPricing(product).finalPrice)}</div>
            : <span className="featured-card-sold" title="Sold products don't show on the homepage">Sold, hidden</span>}
        </div>
        <button
          type="button"
          ref={setActivatorNodeRef}
          className="featured-card-grip"
          {...attributes}
          disabled={disabled}
          aria-label={`Reorder ${name}`}
        >
          <FaGripVertical />
        </button>
      </div>
    </li>
  );
};

/* Featured products in homepage carousel order, rearranged by dragging */
const FeaturedReorder = ({ products, sensors, isTempId, onReorder, onRemove, onImageClick }) => {
  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const indexOf = (id) => products.findIndex(p => p._id === id);
    onReorder(arrayMove(products, indexOf(active.id), indexOf(over.id)));
  };

  return (
    <section className="featured-reorder" aria-labelledby="featured-reorder-title">
      <h2 id="featured-reorder-title">Featured products</h2>
      {products.length === 0 ? (
        <p className="featured-reorder-empty">
          Nothing featured yet. Tick Featured on a product below to add it here. Until then the homepage shows your top-rated products.
        </p>
      ) : (
        <>
          <p>Drag to set the order of the homepage carousel.</p>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={products.map(p => p._id)} strategy={rectSortingStrategy}>
              <ol className="featured-reorder-grid">
                {products.map((product, index) => (
                  <FeaturedCard
                    key={product._id}
                    product={product}
                    position={index + 1}
                    disabled={isTempId(product._id)}
                    onRemove={onRemove}
                    onImageClick={onImageClick}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        </>
      )}
    </section>
  );
};

export default FeaturedReorder;
