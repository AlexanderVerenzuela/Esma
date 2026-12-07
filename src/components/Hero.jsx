import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ClipboardList } from 'lucide-react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import EditableText from './editor/EditableText';
import EditableImage from './editor/EditableImage';
import './Hero.css';

const Hero = () => {
  const container = useRef(null);

  useGSAP(() => {
    gsap.fromTo('.hero-content > *', 
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out',
        delay: 0.2
      }
    );
  }, { scope: container });

  const waMessage = 'Hola Esma Sportwear, quiero cotizar uniformes';

  return (
    <EditableImage 
      id="hero_bg" 
      defaultSrc="/images/hero_background_1781810278116.png" 
      mobileId="hero_bg_mobile"
      defaultMobileSrc="/images/banner-cel.png"
      isBackground={true} 
      className="hero"
    >
      <div className="hero-overlay"></div>
      <div className="container hero-content" ref={container}>
        <div className="pill-tag">
          <span className="pill-dot"></span> <EditableText id="hero_tag" defaultText="CATÁLOGO 2026" />
        </div>
        <EditableText 
          id="hero_title" 
          defaultText='UNIFORMES QUE <br/><span class="text-primary italic">VISTEN</span> TU PASIÓN.' 
          isHtml={true} 
          as="h1" 
        />
        <EditableText 
          id="hero_subtitle" 
          defaultText="Diseños únicos, calidad premium y entrega rápida para tu equipo." 
          as="p" 
          className="hero-subtitle" 
        />
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <a href={`https://wa.me/51943396733?text=${encodeURIComponent(waMessage)}`} className="btn btn-primary" target="_blank" rel="noreferrer">
            <MessageCircle size={20} /> <EditableText id="hero_btn" defaultText="COTIZAR POR WHATSAPP" />
          </a>
          <Link to="/armar-lista" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <ClipboardList size={20} /> ARMAR LISTA
          </Link>
        </div>
      </div>
    </EditableImage>
  );
};

export default Hero;
