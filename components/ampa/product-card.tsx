'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Camera, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Product } from '@/lib/products'
import { formatPrice } from '@/lib/products'
import { colorKey } from '@/lib/catalog'
import { buildProductViews } from '@/lib/gallery-views'

export function ProductCard({ product, from }: { product: Product; from?: string }) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0)
  const [activeSlideIdx, setActiveSlideIdx] = useState(0)
  const trackRef = useRef<HTMLDivElement | null>(null)

  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0]
  const views = useMemo(() => buildProductViews(product, activeColor), [product, activeColor])
  const productUrl = useMemo(() => {
    const params = new URLSearchParams()
    if (from) params.set('from', from)
    if (activeColor) params.set('coloris', colorKey(activeColor))
    const qs = params.toString()
    return `/produit/${product.slug}${qs ? `?${qs}` : ''}`
  }, [product.slug, from, activeColor])

  useEffect(() => {
    setActiveSlideIdx(0)
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [selectedColorIdx, product.slug])

  const scrollToSlide = (nextIdx: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    const wrapped = (nextIdx + views.length) % views.length
    setActiveSlideIdx(wrapped)
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: wrapped * trackRef.current.clientWidth,
        behavior: 'smooth',
      })
    }
  }

  const handleTrackScroll = () => {
    if (!trackRef.current || trackRef.current.clientWidth === 0) return
    const idx = Math.round(trackRef.current.scrollLeft / trackRef.current.clientWidth)
    if (idx !== activeSlideIdx && idx >= 0 && idx < views.length) {
      setActiveSlideIdx(idx)
    }
  }

  return (
    <article className="product-card">
      {/* Clean Unobstructed Garment Photography — Zero Text Badges Over the Suit */}
      <div className="product-photo-wrapper">
        <div
          ref={trackRef}
          className="card-carousel-track"
          onScroll={handleTrackScroll}
        >
          {views.map((v) => (
            <Link key={v.id} href={productUrl} className="product-photo card-carousel-slide">
              <div
                className="zoom-frame-inner"
                style={{
                  transform: v.scale > 1 ? `scale(${v.scale})` : undefined,
                  transformOrigin: v.origin,
                }}
              >
                <Image
                  src={v.src}
                  alt={`${product.name} — ${activeColor?.name ?? ''} (${v.label})`}
                  fill
                  sizes="(max-width: 700px) 50vw, 33vw"
                />
              </div>
            </Link>
          ))}
        </div>

        {views.length > 1 && (
          <>
            <button
              type="button"
              className="card-carousel-arrow prev"
              onClick={(e) => scrollToSlide(activeSlideIdx - 1, e)}
              aria-label="Vue précédente"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="card-carousel-arrow next"
              onClick={(e) => scrollToSlide(activeSlideIdx + 1, e)}
              aria-label="Vue suivante"
            >
              <ChevronRight size={16} />
            </button>

            <div className="card-carousel-dots" aria-hidden="true">
              {views.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  tabIndex={-1}
                  className={i === activeSlideIdx ? 'active' : ''}
                  onClick={(e) => scrollToSlide(i, e)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Crisp Typography & Controls Below the Photo */}
      <div className="product-card-body">
        <div className="product-meta-top">
          <span className="product-collection-tag">
            {product.badge ? product.badge : product.collectionLabel}
          </span>
          <div className="swatches" role="group" aria-label="Choisir une nuance">
            {product.colors.slice(0, 5).map((color, idx) => (
              <button
                key={colorKey(color)}
                type="button"
                title={color.name}
                aria-label={color.name}
                onClick={() => setSelectedColorIdx(idx)}
                className={`swatch-btn ${selectedColorIdx === idx ? 'active' : ''}`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
            {product.colors.length > 5 && (
              <span className="swatch-more-count">+{product.colors.length - 5}</span>
            )}
          </div>
        </div>

        <Link href={productUrl} className="product-name">
          {product.name}
        </Link>

        <div className="product-editorial-footer">
          <span className="product-price">
            {product.price !== null ? `dès ${formatPrice(product.price)}` : 'Sur demande'}
          </span>
          <div className="product-card-footer-actions">
            {product.collectionTag !== 'chemises-accessoires' && (
              <Link
                href={`/essayage-virtuel?modele=${encodeURIComponent(product.slug)}`}
                className="product-card-tryon-icon"
                title="Essayer ce modèle sur votre photo"
                aria-label={`Essayer ${product.name} sur ma photo`}
              >
                <Camera size={14} />
              </Link>
            )}
            <Link href={productUrl} className="product-discover-link">
              <span>Voir</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
