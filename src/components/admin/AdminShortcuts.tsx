import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Compass,
  FileText,
  Shield,
  Layers,
  ArrowRight,
  ExternalLink,
  Download,
  Eye,
  CheckCircle2,
  Lock,
  Cpu,
  Search,
  X,
  Sparkles,
} from 'lucide-react';
import { LoadingButton } from '../ui/LoadingButton';
import { TERMS_AND_CONDITIONS, DISCLAIMER, USER_GUIDELINES } from '../../data/legal/legalContent';

export interface AdminShortcutsProps {
  embedded?: boolean;
}

type TabType = 'flow' | 'documents' | 'skills' | 'security';

interface FlowStep {
  step: string;
  name: string;
  route: string;
  desc: string;
  badge: string;
  color: string;
}

interface DocumentItem {
  id: string;
  title: string;
  category: string;
  desc: string;
  pdfUrl: string;
  mdFile: string;
  fileSize: string;
  date: string;
}

interface SkillItem {
  name: string;
  category: 'Animation & Physics' | 'Visual & UI Design' | 'Testing & A11y' | 'Cloud & Systems';
  desc: string;
  tags: string[];
  keyInvariants: string;
}

interface ExtensionItem {
  name: string;
  version: string;
  purpose: string;
  runtime: 'Browser' | 'Android Native' | 'Edge / Cloud' | 'Dev Tool';
  icon: string;
}

interface LegalSection {
  heading: string;
  content: string | string[];
}

interface LegalDocPayload {
  title?: string;
  version?: string;
  lastUpdated?: string;
  sections?: LegalSection[];
}

interface ActiveModalDoc {
  title: string;
  doc?: LegalDocPayload;
  content?: string;
}

export const AdminShortcuts: React.FC<AdminShortcutsProps> = ({ embedded = false }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('flow');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalDoc, setActiveModalDoc] = useState<ActiveModalDoc | null>(null);

  // 1. NAVIGATION FLOW STEPS
  const flowSteps: FlowStep[] = [
    {
      step: '01',
      name: 'User Consent & Legal Onboarding',
      route: '/consent',
      desc: 'Mandatory 4-form legal onboarding agreement with adult age confirmation and DPDP compliance.',
      badge: 'Step 1',
      color: '#FF9800',
    },
    {
      step: '02',
      name: 'Owner Profile Setup',
      route: '/owner',
      desc: 'Pet parent name, verified Indian phone (+91) OTP, email, and authenticated profile photo upload.',
      badge: 'Step 2',
      color: '#3B82F6',
    },
    {
      step: '03',
      name: 'Location Hierarchy Onboarding',
      route: '/location',
      desc: 'Indian LGD reverse geocoding: State ➔ District ➔ Mandal ➔ Distinct Village/Locality.',
      badge: 'Step 3',
      color: '#10B981',
    },
    {
      step: '04',
      name: 'Pet Choice Bifurcation',
      route: '/choice',
      desc: 'Onboarding choice: Register My Pet, Browse/Post Adoption, or Skip to Community Homepage.',
      badge: 'Step 4',
      color: '#EC4899',
    },
    {
      step: '05',
      name: 'Pet Registration & Details',
      route: '/pet',
      desc: 'Pet profile registration: Name, breed, sex, color, collar/marks, and authenticated photos.',
      badge: 'Step 5',
      color: '#8B5CF6',
    },
    {
      step: '06',
      name: 'Community Homepage & Dashboard',
      route: '/homepage',
      desc: 'Unified community feed (Missing Pets, Safe at Home, Sightings, Adoptions) and safety toggle.',
      badge: 'Step 6',
      color: '#F59E0B',
    },
    {
      step: '07',
      name: 'Report Lost Pet Alert',
      route: '/alert',
      desc: 'Emergency lost dog broadcast with masked owner contact, privacy-safe zone, and SOS flyer.',
      badge: 'Step 7',
      color: '#EF4444',
    },
    {
      step: '08',
      name: 'Live Travel Tracker & 3D Map',
      route: '/navigate',
      desc: 'MapLibre GL 3D navigation & travel tracker with turn cues and live sighting proximity.',
      badge: 'Step 8',
      color: '#14B8A6',
    },
    {
      step: '09',
      name: 'Rider Fast Capture',
      route: '/capture',
      desc: 'Rapid 1-tap missing pet sighting reporter with GPS auto-detection & quick camera snap.',
      badge: 'Step 9',
      color: '#06B6D4',
    },
    {
      step: '10',
      name: 'Community Adoption Listing',
      route: '/adoption-details',
      desc: '3-state regional adoption listing with verified Google account & +91 mobile validation.',
      badge: 'Step 10',
      color: '#EC4899',
    },
    {
      step: '11',
      name: 'Privacy Policy In-App Reader',
      route: '/privacy',
      desc: 'Complete privacy policy document readable in-app and mirrored on GitHub Pages.',
      badge: 'Step 11',
      color: '#6366F1',
    },
    {
      step: '12',
      name: 'Admin Dashboard & Operations',
      route: '/admin',
      desc: 'Live Firestore sync (profiles, pets, alerts, sightings, suggestions) and Indian policy audits.',
      badge: 'Admin',
      color: '#EF4444',
    },
  ];

  // 2. OFFICIAL SPECIFICATION DOCUMENTS (PDFs)
  const documents: DocumentItem[] = [
    {
      id: 'prd',
      title: 'Product Requirements Document (PRD)',
      category: 'Product',
      desc: 'Product scope, user flows, and release requirements.',
      pdfUrl: '/docs/PRD.pdf',
      mdFile: 'docs/PRD.md',
      fileSize: '',
      date: '2026-10-05',
    },
    {
      id: 'trd',
      title: 'Technical Requirements Document (TRD)',
      category: 'Engineering',
      desc: 'Stack, offline sync, media worker, and Firestore rules.',
      pdfUrl: '/docs/TRD.pdf',
      mdFile: 'docs/TRD.md',
      fileSize: '',
      date: '2026-10-02',
    },
    {
      id: 'design-doc',
      title: 'Design System & UX Specification',
      category: 'Design',
      desc: 'Theme tokens, responsive layout, and animations.',
      pdfUrl: '/docs/DESIGN_DOCUMENT.pdf',
      mdFile: 'docs/DESIGN_DOCUMENT.md',
      fileSize: '',
      date: '2026-10-05',
    },
    {
      id: 'arch',
      title: 'System Architecture Blueprint',
      category: 'Architecture',
      desc: 'React SPA, Capacitor Android, Cloudflare Worker, and Firebase.',
      pdfUrl: '/docs/architecture.pdf',
      mdFile: 'docs/architecture.md',
      fileSize: '',
      date: '2026-10-05',
    },
    {
      id: 'database',
      title: 'Firestore Collections & Schema',
      category: 'Database',
      desc: 'profiles, pets, missing_reports, sightings, adoption_pets, app_suggestions.',
      pdfUrl: '/docs/database.pdf',
      mdFile: 'docs/database.md',
      fileSize: '',
      date: '2026-09-28',
    },
    {
      id: 'firebase-setup',
      title: 'Firebase & Cloud Configuration',
      category: 'Infrastructure',
      desc: 'Firebase project, Google Sign-In, and storage setup.',
      pdfUrl: '/docs/firebase-setup.pdf',
      mdFile: 'docs/firebase-setup.md',
      fileSize: '',
      date: '2026-09-28',
    },
    {
      id: 'security-audit',
      title: 'Security & Privacy Audit Report',
      category: 'Security',
      desc: 'Deny-by-default rules, PII masking, and media gateway audit.',
      pdfUrl: '/docs/security-audit-2026-09-29.pdf',
      mdFile: 'docs/security-audit-2026-09-29.md',
      fileSize: '',
      date: '2026-09-30',
    },
    {
      id: 'legal-compliance',
      title: 'Legal & Play Store Compliance',
      category: 'Compliance',
      desc: 'DPDP Act, user safety, and Google Play policy checklist.',
      pdfUrl: '/docs/legal-compliance-checklist.pdf',
      mdFile: 'docs/legal-compliance-checklist.md',
      fileSize: '',
      date: '2026-09-30',
    },
    {
      id: 'android-testing',
      title: 'Android Release & Build Guide',
      category: 'Release',
      desc: 'om.findlostpuppy.app v1.0.13 (code 52) signed AAB release.',
      pdfUrl: '/docs/android-testing.pdf',
      mdFile: 'docs/android-testing.md',
      fileSize: '',
      date: '2026-10-01',
    },
    {
      id: 'app-context',
      title: 'FindLostPuppy App Context Dossier',
      category: 'Reference',
      desc: 'Complete end-to-end product and technical reference.',
      pdfUrl: '/docs/findlostpuppy-app-context.pdf',
      mdFile: 'docs/app-context.md',
      fileSize: '',
      date: '2026-10-05',
    },
  ];

  // 3. SKILLS USED
  const skillsList: SkillItem[] = [
    {
      name: 'character-animation',
      category: 'Animation & Physics',
      desc: 'Advanced SVG and CSS character animation principles for humans and quadrupeds (dogs). 4-beat canine walk cycles and inverse kinematics in SVG.',
      tags: ['Canine 4-Beat', 'SVG Rigging', 'Walk Cycles', 'Reunion Choreography'],
      keyInvariants: 'Smooth paws kinematics, readable motion timing, and accessible reduced-motion fallbacks.',
    },
    {
      name: 'emil-design-eng',
      category: 'Animation & Physics',
      desc: 'Emil Kowalski philosophy on UI polish, component design, animation decisions, and physics springs that make software feel tactile.',
      tags: ['Spring Physics', 'Micro-Interactions', 'Touch Feedback', 'Visual Polish'],
      keyInvariants: 'Fluid easing curves, subtle tactile resistance, zero jarring layout shifts.',
    },
    {
      name: 'frontend-design',
      category: 'Visual & UI Design',
      desc: 'Guidance for distinctive, intentional visual design. Curated palettes (Amber/Orange warmth on charcoal slate), Google Fonts typography (Outfit/Inter).',
      tags: ['Color Harmony', 'Typography', 'Visual Balance', 'Zero Generic'],
      keyInvariants: 'Never use plain default blues/reds; enforce high-contrast dark theme.',
    },
    {
      name: 'responsive-design',
      category: 'Visual & UI Design',
      desc: 'Modern responsive layouts using container queries, fluid typography, CSS Grid, mobile-first breakpoints, and Android cutout protection.',
      tags: ['Container Queries', 'Cutout Safe', 'Fluid Breakpoints', 'Zero Overflow'],
      keyInvariants: 'Support 320px to 1440px+ without any horizontal scrolling or clipping.',
    },
    {
      name: 'gsap-cinematic-animation',
      category: 'Animation & Physics',
      desc: 'Advanced GSAP timeline choreography, multi-actor SVG rigging, soundwave ripples, and interactive animation playback controls.',
      tags: ['GSAP Timelines', 'SVG Morphing', 'Audio Ripples', 'Frame Sync'],
      keyInvariants: 'Performant hardware-accelerated transforms without CPU throttling.',
    },
    {
      name: 'workers-best-practices & wrangler',
      category: 'Cloud & Systems',
      desc: 'Cloudflare Workers edge security gateway for signed Cloudinary media uploads, authenticated delivery, and origin-restricted deletion.',
      tags: ['Cloudflare Workers', 'Signed Media', 'CORS & Origin Guard', 'JWT Verify'],
      keyInvariants: 'Destructive Cloudinary deletion is restricted strictly to GitHub Pages and Capacitor Android.',
    },
    {
      name: 'chrome-devtools & a11y-debugging',
      category: 'Testing & A11y',
      desc: 'Chrome DevTools MCP inspection for Core Web Vitals (CWV), Largest Contentful Paint (LCP), tap target sizing, and WCAG accessibility.',
      tags: ['WCAG 2.1 AA', 'CWV Profiling', 'Screen Readers', 'Tap Targets'],
      keyInvariants: 'All interactive controls must satisfy minimum 44x44px touch targets.',
    },
    {
      name: 'firebase & security-rules-auditor',
      category: 'Cloud & Systems',
      desc: 'Cloud Firestore database querying, security rules evaluation, and Firebase Authentication session management.',
      tags: ['Firestore', 'Security Rules', 'Session Auth', 'Bucket Security'],
      keyInvariants: 'Deny-by-default on all Firestore collections; private reads owner-only.',
    },
    {
      name: 'google-maps-platform',
      category: 'Cloud & Systems',
      desc: 'Production-ready code using Google Maps Platform APIs for geocoding, reverse geocoding, boundary polygons, and location hierarchy.',
      tags: ['Geocoding', 'Polygons', 'Location Hierarchy', 'Privacy Bounds'],
      keyInvariants: 'Never expose raw GPS coordinates in public missing pet listings.',
    },
    {
      name: 'graphify',
      category: 'Cloud & Systems',
      desc: 'Persistent knowledge graph generator for codebase architecture, god node detection, and component dependency pathways.',
      tags: ['AST Graph', 'God Nodes', 'Dependency Trace', 'Architecture'],
      keyInvariants: 'Keep graph.json synchronized after modifying structural components.',
    },
  ];

  // 4. EXTENSIONS & LIBRARIES USED
  const extensionsList: ExtensionItem[] = [
    {
      name: 'React & TypeScript & Vite',
      version: 'v19.2.8 / v6.0.2 / v8.2.2',
      purpose: 'Core SPA framework, strict static type checking, and fast Capacitor/web production bundling.',
      runtime: 'Browser',
      icon: '⚛️',
    },
    {
      name: '@capacitor/core & @capacitor/android',
      version: 'v8.5.2',
      purpose: 'Native Android runtime bridge for package om.findlostpuppy.app (v1.0.13 / code 52).',
      runtime: 'Android Native',
      icon: '📱',
    },
    {
      name: '@capacitor-firebase/authentication',
      version: 'v8.5.2',
      purpose: 'Native Google Sign-In & Phone OTP integration for Android devices.',
      runtime: 'Android Native',
      icon: '🔐',
    },
    {
      name: '@capacitor/geolocation & nativegeocoder',
      version: 'v8.2.2 / v8.0.48',
      purpose: 'Fast GPS coordinate acquisition and reverse geocoding for Indian states and mandals.',
      runtime: 'Android Native',
      icon: '📍',
    },
    {
      name: 'MapLibre GL & @turf/boolean-point-in-polygon',
      version: 'v6.23.0 / v7.4.0',
      purpose: '3D travel-tracker maps and high-speed geo-spatial boundary polygon matching.',
      runtime: 'Browser',
      icon: '🗺️',
    },
    {
      name: 'Firebase SDK',
      version: 'v12.19.0',
      purpose: 'Firestore real-time database, Firebase Auth, and strict owner-only security rules.',
      runtime: 'Edge / Cloud',
      icon: '🔥',
    },
    {
      name: 'Cloudflare Wrangler & Workers',
      version: 'v4.143.1',
      purpose: 'Edge media gateway for signed Cloudinary uploads and origin-restricted asset management.',
      runtime: 'Edge / Cloud',
      icon: '☁️',
    },
    {
      name: 'GSAP, Lucide React & Canvas Confetti',
      version: 'v3.15 / v1.42 / v1.9.4',
      purpose: 'Hardware-accelerated canine animations, consistent SVG icons, and reunion celebrations.',
      runtime: 'Browser',
      icon: '✨',
    },
    {
      name: 'Oxlint & Puppeteer-Core',
      version: 'v1.79.0 / v25.11.0',
      purpose: 'Rust-powered static analysis and automated PDF/QA verification.',
      runtime: 'Dev Tool',
      icon: '⚡',
    },
  ];

  // Filtering
  const filteredFlows = flowSteps.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.route.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDocs = documents.filter(
    (d) =>
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSkills = skillsList.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleOpenLegalModal = (title: string, content: LegalDocPayload | string) => {
    if (typeof content === 'string') {
      setActiveModalDoc({ title, content });
    } else {
      setActiveModalDoc({ title, doc: content });
    }
  };

  const { user, isAdmin } = useAuth();
  const isUserAdmin = Boolean(
    isAdmin ||
    user?.isAdmin ||
    (user?.email && (
      user.email.toLowerCase().trim() === 'jksurampudi5@gmail.com' ||
      user.email.toLowerCase().trim() === 'jayakrishna.jk14@gmail.com'
    ))
  );

  if (!isUserAdmin) {
    return (
      <div
        className="admin-portal-page"
        style={{
          minHeight: '75vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
        }}
      >
        <div
          style={{
            maxWidth: '540px',
            width: '100%',
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98))',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: '16px',
            padding: '40px 28px',
            textAlign: 'center',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(239, 68, 68, 0.15)',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto',
            }}
          >
            <Lock size={32} color="#EF4444" />
          </div>

          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#FFFFFF', margin: '0 0 10px 0' }}>
            Administrator Access Required
          </h2>

          <p style={{ color: '#94A3B8', fontSize: '13px', lineHeight: 1.6, margin: '0 0 24px 0' }}>
            {user
              ? `The signed-in account (${user.email}) does not have administrative privileges. These internal blueprints, workflows, specifications, and security policies are restricted exclusively to authorized administrators.`
              : 'These internal workflows, specification PDFs, and security matrices are restricted exclusively to authorized administrators. Please sign in with an authorized admin account.'}
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => navigate('/owner')}
              style={{
                background: 'linear-gradient(135deg, #FF7900, #E65100)',
                color: '#FFFFFF',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(255, 121, 0, 0.3)',
              }}
            >
              <span>🐾 {user ? 'Switch Account' : 'Sign In as Admin'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/homepage')}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#CBD5E1',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                padding: '10px 20px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <span>← Return to Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="admin-shortcuts-container"
      style={{
        maxWidth: embedded ? '100%' : '1200px',
        margin: '0 auto',
        padding: embedded ? '12px 0' : '24px 20px',
        color: '#F8FAFC',
      }}
    >
      {/* COMPACT SEARCH BAR */}
      <div style={{ marginBottom: '18px', position: 'relative' }}>
        <Search size={16} style={{ position: 'absolute', left: '14px', top: '12px', color: '#64748B' }} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search navigation steps, PDF documents, skills, extensions, or security rules..."
          style={{
            width: '100%',
            background: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '10px',
            padding: '10px 38px 10px 40px',
            color: '#F8FAFC',
            fontSize: '13px',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            style={{
              position: 'absolute',
              right: '12px',
              top: '10px',
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* NAVIGATION TABS */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          paddingBottom: '12px',
          marginBottom: '24px',
          overflowX: 'auto',
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('flow')}
          style={{
            background: activeTab === 'flow' ? 'linear-gradient(135deg, #FF7900, #E65100)' : 'rgba(30, 41, 59, 0.8)',
            color: '#FFFFFF',
            border: activeTab === 'flow' ? '1px solid #FF9800' : '1px solid rgba(255, 255, 255, 0.1)',
            padding: '10px 20px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeTab === 'flow' ? '0 4px 12px rgba(255, 121, 0, 0.35)' : 'none',
            transition: 'all 0.2s ease',
          }}
        >
          <Compass size={16} />
          <span>🗺️ Navigation Flow ({filteredFlows.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          style={{
            background: activeTab === 'documents' ? 'linear-gradient(135deg, #FF7900, #E65100)' : 'rgba(30, 41, 59, 0.8)',
            color: '#FFFFFF',
            border: activeTab === 'documents' ? '1px solid #FF9800' : '1px solid rgba(255, 255, 255, 0.1)',
            padding: '10px 20px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeTab === 'documents' ? '0 4px 12px rgba(255, 121, 0, 0.35)' : 'none',
            transition: 'all 0.2s ease',
          }}
        >
          <FileText size={16} />
          <span>📄 Official Documents & PDFs ({filteredDocs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('skills')}
          style={{
            background: activeTab === 'skills' ? 'linear-gradient(135deg, #FF7900, #E65100)' : 'rgba(30, 41, 59, 0.8)',
            color: '#FFFFFF',
            border: activeTab === 'skills' ? '1px solid #FF9800' : '1px solid rgba(255, 255, 255, 0.1)',
            padding: '10px 20px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeTab === 'skills' ? '0 4px 12px rgba(255, 121, 0, 0.35)' : 'none',
            transition: 'all 0.2s ease',
          }}
        >
          <Cpu size={16} />
          <span>🧩 Skills & Extensions Used ({skillsList.length + extensionsList.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          style={{
            background: activeTab === 'security' ? 'linear-gradient(135deg, #FF7900, #E65100)' : 'rgba(30, 41, 59, 0.8)',
            color: '#FFFFFF',
            border: activeTab === 'security' ? '1px solid #FF9800' : '1px solid rgba(255, 255, 255, 0.1)',
            padding: '10px 20px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: activeTab === 'security' ? '0 4px 12px rgba(255, 121, 0, 0.35)' : 'none',
            transition: 'all 0.2s ease',
          }}
        >
          <Shield size={16} />
          <span>🛡️ Security & Privacy Matrix</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: NAVIGATION FLOW TABLE */}
      {/* ========================================================= */}
      {activeTab === 'flow' && (
        <div style={{ animation: 'emilPageEnterVertical 0.34s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}>
          {/* 21st.dev Component Transition Showcase Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(255, 121, 0, 0.08) 0%, rgba(15, 23, 42, 0.8) 100%)',
              border: '1px solid rgba(255, 121, 0, 0.25)',
              borderRadius: '12px',
              padding: '16px 20px',
              marginBottom: '18px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Sparkles size={16} color="#FF9800" />
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: '#FFFFFF' }}>
                  21st.dev Component Transition Engine ({flowSteps.length} Core Flow Steps)
                </h4>
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: '#94A3B8', lineHeight: 1.4 }}>
                Switch between components below to experience Emil Kowalski fluid spring transitions, glowing top progress bar, and state-morphing animations.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {flowSteps.map((step) => (
                <LoadingButton
                  key={step.step}
                  variant="secondary"
                  size="sm"
                  gapDurationMs={350}
                  loadingText="Switching…"
                  onClick={() => navigate(step.route)}
                  title={`${step.step} - ${step.name}`}
                  style={{
                    fontSize: '11px',
                    padding: '5px 10px',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                  }}
                >
                  <span style={{ color: step.color, fontWeight: 800 }}>{step.step}</span>
                  <span style={{ maxWidth: '90px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {step.name.split(' ')[0]}
                  </span>
                </LoadingButton>
              ))}
            </div>
          </div>

          <div
            style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
            }}
          >
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: 'rgba(15, 23, 42, 0.9)', borderBottom: '2px solid rgba(255, 121, 0, 0.3)' }}>
                    <th style={{ padding: '14px 16px', fontWeight: 800, color: '#FF9800', width: '70px' }}>STEP</th>
                    <th style={{ padding: '14px 16px', fontWeight: 700, color: '#E2E8F0' }}>SCREEN NAME</th>
                    <th style={{ padding: '14px 16px', fontWeight: 700, color: '#E2E8F0' }}>ROUTE / TRIGGER</th>
                    <th style={{ padding: '14px 16px', fontWeight: 700, color: '#E2E8F0' }}>DESCRIPTION</th>
                    <th style={{ padding: '14px 16px', fontWeight: 700, color: '#E2E8F0', width: '160px', textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFlows.map((flow, idx) => (
                    <tr
                      key={flow.step}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                        background: idx % 2 === 0 ? 'rgba(30, 41, 59, 0.3)' : 'rgba(15, 23, 42, 0.3)',
                        transition: 'background 0.2s',
                      }}
                    >
                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            background: flow.color,
                            color: '#FFFFFF',
                            fontSize: '11px',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            display: 'inline-block',
                          }}
                        >
                          {flow.step}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: '#FFFFFF' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>{flow.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <code
                          style={{
                            background: 'rgba(0, 0, 0, 0.4)',
                            color: '#38BDF8',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontFamily: 'monospace',
                            border: '1px solid rgba(56, 189, 248, 0.2)',
                          }}
                        >
                          {flow.route}
                        </code>
                      </td>
                      <td style={{ padding: '14px 16px', color: '#94A3B8', lineHeight: '1.4' }}>
                        {flow.desc}
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <LoadingButton
                            variant="primary"
                            size="sm"
                            gapDurationMs={350}
                            loadingText="Launching…"
                            onClick={() => navigate(flow.route)}
                          >
                            <span>Launch</span>
                            <ArrowRight size={12} />
                          </LoadingButton>
                          <a
                            href={flow.route}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              background: 'rgba(255, 255, 255, 0.08)',
                              color: '#CBD5E1',
                              border: '1px solid rgba(255, 255, 255, 0.15)',
                              padding: '6px 10px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                            }}
                            title="Open in new tab"
                          >
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: OFFICIAL DOCUMENTS & PDFS */}
      {/* ========================================================= */}
      {activeTab === 'documents' && (
        <div style={{ animation: 'emilPageEnterVertical 0.34s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}>
          <div
            style={{
              maxWidth: '780px',
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '14px',
              overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
            }}
          >
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: 'rgba(15, 23, 42, 0.92)', borderBottom: '2px solid rgba(255, 121, 0, 0.35)' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: '#FF9800', width: '140px', borderRight: '1px solid rgba(255, 255, 255, 0.06)' }}>CATEGORY</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: '#E2E8F0', borderRight: '1px solid rgba(255, 255, 255, 0.06)' }}>DOCUMENT</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: '#E2E8F0', width: '150px', textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocs.map((doc, idx) => (
                    <tr
                      key={doc.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
                        background: idx % 2 === 0 ? 'rgba(30, 41, 59, 0.35)' : 'rgba(15, 23, 42, 0.35)',
                      }}
                    >
                      <td style={{ padding: '11px 16px', borderRight: '1px solid rgba(255, 255, 255, 0.06)' }}>
                        <span
                          style={{
                            background: 'rgba(255, 121, 0, 0.15)',
                            color: '#FF9800',
                            fontSize: '10px',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            border: '1px solid rgba(255, 121, 0, 0.3)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em',
                            display: 'inline-block',
                          }}
                        >
                          {doc.category}
                        </span>
                      </td>
                      <td style={{ padding: '11px 16px', fontWeight: 700, color: '#FFFFFF', borderRight: '1px solid rgba(255, 255, 255, 0.06)' }}>
                        {doc.title}
                      </td>
                      <td style={{ padding: '11px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <a
                            href={doc.pdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              background: 'linear-gradient(135deg, #FF7900, #E65100)',
                              color: '#FFFFFF',
                              padding: '6px 12px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: 700,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                            }}
                          >
                            <FileText size={13} />
                            <span>Open</span>
                            <ExternalLink size={11} />
                          </a>
                          <a
                            href={doc.pdfUrl}
                            download
                            style={{
                              background: 'rgba(255, 255, 255, 0.08)',
                              color: '#CBD5E1',
                              border: '1px solid rgba(255, 255, 255, 0.15)',
                              padding: '6px 10px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: 600,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                            title="Download PDF"
                          >
                            <Download size={13} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: SKILLS & EXTENSIONS USED */}
      {/* ========================================================= */}
      {activeTab === 'skills' && (
        <div style={{ animation: 'emilPageEnterVertical 0.34s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}>
          {/* SKILLS SECTION */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Cpu size={18} color="#FF7900" />
              <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
                Active Agent Skills ({filteredSkills.length})
              </h2>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))',
                gap: '16px',
              }}
            >
              {filteredSkills.map((skill) => (
                <div
                  key={skill.name}
                  style={{
                    background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.78), rgba(15, 23, 42, 0.88))',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderTop: '2px solid rgba(255, 121, 0, 0.55)',
                    borderRadius: '14px',
                    padding: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px',
                    boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                      <code
                        style={{
                          background: 'rgba(255, 121, 0, 0.14)',
                          color: '#FF9800',
                          padding: '4px 10px',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: 700,
                          fontFamily: 'monospace',
                          border: '1px solid rgba(255, 121, 0, 0.35)',
                        }}
                      >
                        {skill.name}
                      </code>
                      <span
                        style={{
                          fontSize: '11px',
                          color: '#94A3B8',
                          fontWeight: 600,
                          background: 'rgba(255, 255, 255, 0.05)',
                          padding: '3px 8px',
                          borderRadius: '9999px',
                        }}
                      >
                        {skill.category}
                      </span>
                    </div>

                    <p style={{ fontSize: '12.5px', color: '#CBD5E1', margin: '0 0 12px 0', lineHeight: '1.5' }}>
                      {skill.desc}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {skill.tags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            color: '#94A3B8',
                            fontSize: '10.5px',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      background: 'rgba(15, 23, 42, 0.7)',
                      borderLeft: '3px solid #FF7900',
                      padding: '8px 12px',
                      borderRadius: '0 8px 8px 0',
                      fontSize: '11.5px',
                      color: '#FDBA74',
                      lineHeight: '1.4',
                    }}
                  >
                    <strong>Invariant:</strong> {skill.keyInvariants}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* EXTENSIONS & PACKAGES SECTION */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Layers size={18} color="#3B82F6" />
              <h2 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
                Installed Extensions & Core Dependencies ({extensionsList.length})
              </h2>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '14px',
              }}
            >
              {extensionsList.map((ext) => (
                <div
                  key={ext.name}
                  style={{
                    background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.72), rgba(15, 23, 42, 0.85))',
                    border: '1px solid rgba(255, 255, 255, 0.09)',
                    borderTop: '2px solid rgba(59, 130, 246, 0.5)',
                    borderRadius: '12px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '16px' }}>{ext.icon}</span>
                      <strong style={{ fontSize: '13px', color: '#FFFFFF' }}>{ext.name}</strong>
                    </div>
                    <span
                      style={{
                        background: 'rgba(59, 130, 246, 0.15)',
                        color: '#60A5FA',
                        fontSize: '10px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontFamily: 'monospace',
                      }}
                    >
                      {ext.version}
                    </span>
                  </div>

                  <p style={{ fontSize: '11px', color: '#94A3B8', margin: '0 0 8px 0', lineHeight: '1.4' }}>
                    {ext.purpose}
                  </p>

                  <div style={{ fontSize: '10px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Runtime: <strong style={{ color: '#E2E8F0' }}>{ext.runtime}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: SECURITY MATRIX & INVARIANTS */}
      {/* ========================================================= */}
      {activeTab === 'security' && (
        <div style={{ animation: 'emilPageEnterVertical 0.34s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}>
          {/* TOP INVARIANTS CARDS */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '16px',
              marginBottom: '24px',
            }}
          >
            <div
              style={{
                background: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '12px',
                padding: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Lock size={16} color="#EF4444" />
                <h3 style={{ fontSize: '14px', fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
                  Deny-by-Default Firestore
                </h3>
              </div>
              <p style={{ fontSize: '12px', color: '#94A3B8', margin: 0, lineHeight: '1.45' }}>
                All reads & writes are denied by default. Pet documents and SAFE reports are readable only by their verified owner or admin.
              </p>
            </div>

            <div
              style={{
                background: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: '12px',
                padding: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Eye size={16} color="#F59E0B" />
                <h3 style={{ fontSize: '14px', fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
                  Automatic PII Masking
                </h3>
              </div>
              <p style={{ fontSize: '12px', color: '#94A3B8', margin: 0, lineHeight: '1.45' }}>
                Public owner contacts are masked (e.g. <code>+91 86••••••48</code>, <code>j•••5@gmail.com</code>). Exact GPS coordinates are never leaked.
              </p>
            </div>

            <div
              style={{
                background: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '12px',
                padding: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <CheckCircle2 size={16} color="#10B981" />
                <h3 style={{ fontSize: '14px', fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
                  Authenticated Cloudinary Gateway
                </h3>
              </div>
              <p style={{ fontSize: '12px', color: '#94A3B8', margin: 0, lineHeight: '1.45' }}>
                Signed uploads via Cloudflare Worker under <code>findlostpuppy/private/*</code> and <code>findlostpuppy/recovery/*</code>. Asset deletion is restricted to GitHub Pages and Android.
              </p>
            </div>
          </div>

          {/* LEGAL & CONSENT FORMS */}
          <div
            style={{
              background: 'rgba(30, 41, 59, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              padding: '20px',
              marginBottom: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#FFFFFF', margin: '0 0 4px 0' }}>
                  User Consent Agreements & Legal Contracts
                </h3>
                <p style={{ fontSize: '12px', color: '#94A3B8', margin: 0 }}>
                  Mandatory affirmative agreements required by all pet parents before accessing location & pet services.
                </p>
              </div>

              <a
                href="https://jksurampudi5.github.io/findlostpuppy/privacy-policy.html"
                target="_blank"
                rel="noreferrer"
                style={{
                  background: 'rgba(59, 130, 246, 0.15)',
                  color: '#60A5FA',
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>Live Web Privacy Policy</span>
                <ExternalLink size={12} />
              </a>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
              <button
                type="button"
                onClick={() => handleOpenLegalModal('Terms & Conditions (v1.0)', TERMS_AND_CONDITIONS)}
                style={{
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>Terms & Conditions</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Platform usage terms, community conduct</div>
                </div>
                <Eye size={15} color="#FF9800" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/privacy')}
                style={{
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>Privacy Policy (In-App)</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>DPDP Act & GDPR compliant privacy disclosure</div>
                </div>
                <ArrowRight size={15} color="#3B82F6" />
              </button>

              <button
                type="button"
                onClick={() => handleOpenLegalModal('Platform Safety Disclaimer', DISCLAIMER)}
                style={{
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>Safety Disclaimer</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Pet recovery safety, bystander guidelines</div>
                </div>
                <Eye size={15} color="#10B981" />
              </button>

              <button
                type="button"
                onClick={() => handleOpenLegalModal('Community Guidelines', USER_GUIDELINES)}
                style={{
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>Community Guidelines</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Zero spam, respectful search party rules</div>
                </div>
                <Eye size={15} color="#EC4899" />
              </button>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* IN-APP DOCUMENT READER MODAL */}
      {/* ========================================================= */}
      {activeModalDoc && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setActiveModalDoc(null)}
        >
          <div
            style={{
              background: '#0F172A',
              border: '1px solid rgba(255, 121, 0, 0.4)',
              borderRadius: '16px',
              maxWidth: '780px',
              width: '100%',
              maxHeight: '85vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: '16px 22px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'rgba(30, 41, 59, 0.85)',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#FFFFFF' }}>
                  {activeModalDoc.doc?.title || activeModalDoc.title}
                </h3>
                {(activeModalDoc.doc?.version || activeModalDoc.doc?.lastUpdated) && (
                  <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>
                    {activeModalDoc.doc.version ? `Version ${activeModalDoc.doc.version}` : ''}
                    {activeModalDoc.doc.version && activeModalDoc.doc.lastUpdated ? ' • ' : ''}
                    {activeModalDoc.doc.lastUpdated ? `Updated ${activeModalDoc.doc.lastUpdated}` : ''}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveModalDoc(null)}
                style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
                aria-label="Close document"
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                padding: '22px 24px',
                overflowY: 'auto',
                color: '#CBD5E1',
                fontSize: '13.5px',
                lineHeight: '1.65',
                fontFamily: 'system-ui, -apple-system, sans-serif',
              }}
            >
              {activeModalDoc.doc?.sections ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {activeModalDoc.doc.sections.map((section, sIdx) => (
                    <section
                      key={sIdx}
                      style={{
                        background: 'rgba(30, 41, 59, 0.45)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '10px',
                        padding: '14px 16px',
                      }}
                    >
                      <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', fontWeight: 700, color: '#FF9800' }}>
                        {section.heading}
                      </h4>
                      {Array.isArray(section.content) ? (
                        <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {section.content.map((point, pIdx) => (
                            <li key={pIdx} style={{ color: '#E2E8F0' }}>
                              {point}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p style={{ margin: 0, color: '#E2E8F0' }}>{section.content}</p>
                      )}
                    </section>
                  ))}
                </div>
              ) : (
                <div style={{ whiteSpace: 'pre-wrap' }}>{activeModalDoc.content}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminShortcuts;
