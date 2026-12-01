import {Eye, Instagram, Mail} from 'lucide-react';
import {STUDIO_EMAIL, WHATSAPP_NUMBER} from '../data/products';
import {WhatsAppIcon} from './WhatsAppIcon';

interface FooterProps {
  visitCount: number;
  onOpenPresentation: () => void;
  onOpenAdmin: () => void;
}

export function Footer({visitCount, onOpenPresentation, onOpenAdmin}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#d4af37]/25 bg-[#1e110a] py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <a
            href="#inicio"
            className="font-serif-display text-gold-gradient text-2xl font-bold tracking-wide"
          >
            Ateliê Alex
          </a>
          <p className="mt-1.5 text-xs text-[#cbbca0]">
            Pinturas a óleo, peças em vidro pintadas à mão, caixas em decoupage e vasos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-[#cbbca0]">
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp Ateliê Alex"
            className="inline-flex items-center gap-2 transition-colors hover:text-[#f5e6a8]"
          >
            <WhatsAppIcon className="h-4 w-4 text-[#4ade80]" />
            <span>WhatsApp</span>
          </a>

          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram Ateliê Alex"
            className="inline-flex items-center gap-2 transition-colors hover:text-[#f5e6a8]"
          >
            <Instagram className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
            <span>Instagram</span>
          </a>

          <a
            href={`mailto:${STUDIO_EMAIL}`}
            aria-label="E-mail Ateliê Alex"
            className="inline-flex items-center gap-2 transition-colors hover:text-[#f5e6a8]"
          >
            <Mail className="h-4 w-4 text-[#d4af37]" aria-hidden="true" />
            <span>E-mail</span>
          </a>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-6xl flex-col items-start justify-between gap-4 border-t border-[#d4af37]/15 px-4 pt-6 text-xs text-[#cbbca0]/85 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p>© {year} Ateliê Alex. Todos os direitos reservados.</p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-1.5 tabular-nums text-[#f3e9d2]">
            <Eye className="h-3.5 w-3.5 text-[#d4af37]" aria-hidden="true" />
            <span>Visitas ao site: {visitCount.toLocaleString('pt-BR')}</span>
          </span>

          <span aria-hidden="true" className="text-[#d4af37]/50">
            ·
          </span>

          <button
            type="button"
            onClick={onOpenPresentation}
            className="cursor-pointer underline-offset-4 hover:text-[#f5e6a8] hover:underline"
          >
            Apresentação do Ateliê
          </button>

          <span aria-hidden="true" className="text-[#d4af37]/50">
            ·
          </span>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="cursor-pointer font-medium text-[#d4af37] underline-offset-4 hover:text-[#f5e6a8] hover:underline"
          >
            Painel Administrativo
          </button>
        </div>
      </div>
    </footer>
  );
}
