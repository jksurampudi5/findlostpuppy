import React from 'react';
import { Heart, ShieldCheck, Landmark, Building2, MapPin, Home } from 'lucide-react';
import type { AdoptionPet } from '../types';

interface AdoptionPosterCardProps {
  pet: AdoptionPet;
  id?: string;
  className?: string;
}

export const AdoptionPosterCard: React.FC<AdoptionPosterCardProps> = ({ pet, id = 'adoption-share-card-element', className = '' }) => {
  const medicalList = [
    pet.vaccinated ? 'Vaccinated' : null,
    pet.dewormed ? 'Dewormed' : null,
    pet.spayedOrNeutered ? 'Neutered / Spayed' : null,
  ].filter(Boolean) as string[];

  return (
    <div
      id={id}
      className={`adoption-poster-card-element ${className}`}
      style={{
        background: 'transparent',
        border: 'none',
        borderRadius: '0',
        padding: '0',
        boxShadow: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Card Top Brand & Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '0.65rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '1rem' }}>🐾</span>
          <strong style={{ fontSize: '0.88rem', color: '#FFFFFF', letterSpacing: '0.02em' }}>
            FindLostPuppy Adoption
          </strong>
        </div>
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            color: '#F472B6',
            background: 'rgba(236, 72, 153, 0.18)',
            border: '1px solid rgba(244, 114, 182, 0.35)',
            padding: '2px 8px',
            borderRadius: '999px',
          }}
        >
          ♥ Open for Adoption
        </span>
      </div>

      {/* Photo and Primary Info */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div
          style={{
            width: '105px',
            height: '105px',
            borderRadius: '16px',
            overflow: 'hidden',
            background: '#2A1828',
            border: '2px solid rgba(244, 114, 182, 0.6)',
            boxShadow: '0 4px 16px rgba(236, 72, 153, 0.3)',
            flexShrink: 0,
          }}
        >
          {pet.photo ? (
            <img
              src={pet.photo}
              alt={pet.petName}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F472B6' }}>
              <Heart size={36} />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2 }}>
            {pet.petName}
          </h3>
          <span style={{ fontSize: '0.85rem', color: '#FCE7F3', fontWeight: 600 }}>
            {pet.breed || 'Indie / Desi Dog'}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '2px' }}>
            {pet.gender && (
              <span style={{ fontSize: '0.7rem', color: '#D1D5DB', background: 'rgba(255, 255, 255, 0.08)', padding: '2px 6px', borderRadius: '6px' }}>
                {pet.gender}
              </span>
            )}
            {pet.age && (
              <span style={{ fontSize: '0.7rem', color: '#D1D5DB', background: 'rgba(255, 255, 255, 0.08)', padding: '2px 6px', borderRadius: '6px' }}>
                {pet.age}
              </span>
            )}
            {pet.size && (
              <span style={{ fontSize: '0.7rem', color: '#D1D5DB', background: 'rgba(255, 255, 255, 0.08)', padding: '2px 6px', borderRadius: '6px' }}>
                {pet.size}
              </span>
            )}
          </div>
          {medicalList.length > 0 && (
            <span style={{ fontSize: '0.74rem', color: '#34D399', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600, marginTop: '2px' }}>
              <ShieldCheck size={12} /> {medicalList.join(' • ')}
            </span>
          )}
        </div>
      </div>

      {/* 📍 4 LOCATION CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '0.5rem',
          background: 'rgba(0, 0, 0, 0.35)',
          padding: '0.75rem',
          borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.06)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Landmark size={14} style={{ color: '#A855F7', flexShrink: 0 }} />
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <small style={{ display: 'block', fontSize: '0.66rem', color: '#9CA3AF', textTransform: 'uppercase' }}>State</small>
            <strong style={{ display: 'block', fontSize: '0.8rem', color: '#F3F4F6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {pet.state || 'Selected'}
            </strong>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Building2 size={14} style={{ color: '#38BDF8', flexShrink: 0 }} />
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <small style={{ display: 'block', fontSize: '0.66rem', color: '#9CA3AF', textTransform: 'uppercase' }}>District</small>
            <strong style={{ display: 'block', fontSize: '0.8rem', color: '#F3F4F6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {pet.district || 'Selected'}
            </strong>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <MapPin size={14} style={{ color: '#34D399', flexShrink: 0 }} />
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <small style={{ display: 'block', fontSize: '0.66rem', color: '#9CA3AF', textTransform: 'uppercase' }}>Mandal</small>
            <strong style={{ display: 'block', fontSize: '0.8rem', color: '#F3F4F6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {pet.mandal || 'Selected'}
            </strong>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Home size={14} style={{ color: '#FB923C', flexShrink: 0 }} />
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <small style={{ display: 'block', fontSize: '0.66rem', color: '#9CA3AF', textTransform: 'uppercase' }}>Village / Locality</small>
            <strong style={{ display: 'block', fontSize: '0.8rem', color: '#F3F4F6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {pet.village || pet.city || 'Selected'}{pet.pinCode ? ` (PIN ${pet.pinCode})` : ''}
            </strong>
          </div>
        </div>
      </div>

      {/* Description */}
      {pet.description && (
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#D1D5DB', fontStyle: 'italic', lineHeight: 1.4 }}>
          "{pet.description.slice(0, 110)}{pet.description.length > 110 ? '...' : ''}"
        </p>
      )}

      {/* Authorized Location & Verification Box (No direct phone/email sharing) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
          padding: '0.65rem 0.85rem',
          background: 'rgba(16, 185, 129, 0.12)',
          borderRadius: '10px',
          border: '1px solid rgba(52, 211, 153, 0.28)',
        }}
      >
        <ShieldCheck size={18} style={{ color: '#34D399', flexShrink: 0, marginTop: '2px' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <small style={{ display: 'block', fontSize: '0.68rem', color: '#34D399', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
            AUTHORIZED ADOPTION LOCATION & SAFE REHOMING
          </small>
          <strong style={{ display: 'block', fontSize: '0.86rem', color: '#FFFFFF', marginTop: '2px', lineHeight: 1.3 }}>
            {pet.village ? `${pet.village}, ` : ''}{pet.mandal ? `${pet.mandal}, ` : ''}{pet.district}, {pet.state}{pet.pinCode ? ` - ${pet.pinCode}` : ''}
          </strong>
          <span style={{ display: 'block', fontSize: '0.72rem', color: '#9CA3AF', marginTop: '3px' }}>
            In-Person Verification Required • Rescuer Direct Contact Masked for AWBI Compliance
          </span>
        </div>
      </div>
    </div>
  );
};
