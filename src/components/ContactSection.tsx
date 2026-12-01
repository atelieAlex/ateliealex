import {useState, type FormEvent} from 'react';
import {CheckCircle2, Instagram, Mail, Send} from 'lucide-react';
import {STUDIO_EMAIL, STUDIO_INSTAGRAM, WHATSAPP_DISPLAY, WHATSAPP_NUMBER} from '../data/products';
import {WhatsAppIcon} from './WhatsAppIcon';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Aquisição de obra');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Por favor, preencha seu nome, e-mail e mensagem antes de enviar.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <section id="contato" className="py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Direct Channels */}
        <div className="lg:col-span-5">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#d4af37]">
            Atendimento &amp; Encomendas
          </p>
          <h2
            className="font-serif-display mt-3 text-3xl font-semibold text-[#f3e9d2] sm:text-4xl"
            style={{textWrap: 'balance'}}
          >
            Converse diretamente com o Ateliê Alex
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-[#cbbca0]">
            Tire dúvidas sobre dimensões, molduras, envio protegido para todo o Brasil ou solicite
            uma encomenda personalizada em óleo ou decoupage.
          </p>

          <div className="mt-8 divide-y divide-[#d4af37]/20 border-y border-[#d4af37]/20">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Olá, Alex! Gostaria de conversar sobre as obras do Ateliê Alex.',
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between py-4 transition-colors hover:text-[#f5e6a8]"
            >
              <div className="flex items-center gap-3.5">
                <WhatsAppIcon className="h-5 w-5 text-[#4ade80]" />
                <div>
                  <p className="text-xs tracking-wider uppercase text-[#cbbca0]">WhatsApp</p>
                  <p className="tabular-nums text-sm font-medium text-[#f3e9d2] group-hover:text-[#f5e6a8]">
                    +55 {WHATSAPP_DISPLAY}
                  </p>
                </div>
              </div>
              <span className="text-xs text-[#d4af37]">Conversar →</span>
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between py-4 transition-colors hover:text-[#f5e6a8]"
            >
              <div className="flex items-center gap-3.5">
                <Instagram className="h-5 w-5 text-[#d4af37]" aria-hidden="true" />
                <div>
                  <p className="text-xs tracking-wider uppercase text-[#cbbca0]">Instagram</p>
                  <p className="text-sm font-medium text-[#f3e9d2] group-hover:text-[#f5e6a8]">
                    {STUDIO_INSTAGRAM}
                  </p>
                </div>
              </div>
              <span className="text-xs text-[#d4af37]">Seguir →</span>
            </a>

            <a
              href={`mailto:${STUDIO_EMAIL}`}
              className="group flex items-center justify-between py-4 transition-colors hover:text-[#f5e6a8]"
            >
              <div className="flex items-center gap-3.5">
                <Mail className="h-5 w-5 text-[#d4af37]" aria-hidden="true" />
                <div>
                  <p className="text-xs tracking-wider uppercase text-[#cbbca0]">E-mail</p>
                  <p className="text-sm font-medium text-[#f3e9d2] group-hover:text-[#f5e6a8]">
                    {STUDIO_EMAIL}
                  </p>
                </div>
              </div>
              <span className="text-xs text-[#d4af37]">Escrever →</span>
            </a>
          </div>
        </div>

        {/* Right Contact Form */}
        <div className="border border-[#d4af37]/25 bg-[#352013]/75 p-6 sm:p-8 lg:col-span-7">
          {submitted ? (
            <div className="flex h-full flex-col items-start justify-center py-8">
              <CheckCircle2 className="h-9 w-9 text-[#b8c87a]" aria-hidden="true" />
              <h3 className="font-serif-display mt-4 text-3xl font-semibold text-[#f5e6a8]">
                Mensagem recebida com carinho
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#cbbca0]">
                Obrigada, <strong className="text-[#f3e9d2]">{name}</strong>. Sua solicitação sobre{' '}
                <strong className="text-[#f3e9d2]">{subject}</strong> foi registrada. Responderemos
                para <span className="text-[#f3e9d2]">{email}</span> em breve.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="mt-6 inline-flex h-10 cursor-pointer items-center rounded-sm border border-[#d4af37]/45 px-5 text-xs font-medium text-[#f5e6a8] transition-colors hover:bg-[#5a3a22]"
              >
                Enviar outra mensagem
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <h3 className="font-serif-display text-2xl font-semibold text-[#f3e9d2]">
                Envie uma mensagem ao ateliê
              </h3>

              {error && (
                <p
                  role="alert"
                  className="border border-[#9b3b42]/70 bg-[#4b161b]/70 px-4 py-2.5 text-xs text-[#f3d2d4]"
                >
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                  >
                    Nome completo
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="mt-1.5 h-11 w-full rounded-sm border border-[#d4af37]/30 bg-[#24150c] px-3.5 text-sm text-[#f3e9d2] placeholder:text-[#cbbca0]/45 focus:border-[#d4af37] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                  >
                    E-mail
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="mt-1.5 h-11 w-full rounded-sm border border-[#d4af37]/30 bg-[#24150c] px-3.5 text-sm text-[#f3e9d2] placeholder:text-[#cbbca0]/45 focus:border-[#d4af37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                >
                  Assunto
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-sm border border-[#d4af37]/30 bg-[#24150c] px-3.5 text-sm text-[#f3e9d2] focus:border-[#d4af37] focus:outline-none"
                >
                  <option value="Aquisição de obra">Aquisição de obra do acervo</option>
                  <option value="Pintura sob encomenda">Pintura a óleo sob encomenda</option>
                  <option value="Caixa personalizada">Caixa em decoupage personalizada</option>
                  <option value="Envio e molduras">Dúvidas sobre envio e molduras</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium tracking-wider uppercase text-[#cbbca0]"
                >
                  Mensagem
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Conte sobre a obra de seu interesse ou a peça que deseja encomendar..."
                  className="mt-1.5 w-full rounded-sm border border-[#d4af37]/30 bg-[#24150c] p-3.5 text-sm text-[#f3e9d2] placeholder:text-[#cbbca0]/45 focus:border-[#d4af37] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="btn-gold inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-sm px-7 text-sm font-semibold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e6a8]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Enviar Mensagem</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
