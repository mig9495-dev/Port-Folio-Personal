import {
  AlertCircle,
  CheckCircle2,
  Mail,
  MapPin,
  RefreshCw,
  Send,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {type FormEvent, useCallback, useMemo, useState} from 'react';
import {PROFILE_DATA} from '../data/curriculum';

const INQUIRY_REASONS = [
  'Consulta general',
  'Referencias laborales',
  'Contacto personal',
  'Otro asunto',
] as const;

type InquiryReason = (typeof INQUIRY_REASONS)[number];

interface CaptchaChallenge {
  left: number;
  right: number;
  operator: '+' | '-';
  answer: number;
}

function createCaptcha(): CaptchaChallenge {
  const useSubtraction = Math.random() > 0.5;
  if (useSubtraction) {
    const left = Math.floor(Math.random() * 8) + 6; // 6..13
    const right = Math.floor(Math.random() * 5) + 1; // 1..5
    return {left, right, operator: '-', answer: left - right};
  }
  const left = Math.floor(Math.random() * 8) + 2; // 2..9
  const right = Math.floor(Math.random() * 8) + 2; // 2..9
  return {left, right, operator: '+', answer: left + right};
}

function renderCaptchaPng(challenge: CaptchaChallenge): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 188;
  canvas.height = 52;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Fondo blanco limpio con sutil trama antispam
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(10 + i * 44, 6);
    ctx.lineTo(28 + i * 42, 46);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(182, 137, 56, 0.28)';
  ctx.beginPath();
  ctx.moveTo(12, 26 + (challenge.left % 7) - 3);
  ctx.bezierCurveTo(64, 14, 124, 38, 176, 24);
  ctx.stroke();

  const tokens = [
    {text: String(challenge.left), color: '#0B1F3A', x: 26},
    {text: challenge.operator, color: '#B68938', x: 64},
    {text: String(challenge.right), color: '#0B1F3A', x: 100},
    {text: '=', color: '#64748B', x: 134},
    {text: '?', color: '#64748B', x: 162},
  ];

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  tokens.forEach((token, idx) => {
    ctx.save();
    const angle = idx % 2 === 0 ? -0.05 : 0.05;
    ctx.translate(token.x, 27);
    ctx.rotate(angle);
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillStyle = token.color;
    ctx.fillText(token.text, 0, 0);
    ctx.restore();
  });

  return canvas.toDataURL('image/png');
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactSection() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [motivo, setMotivo] = useState<InquiryReason>('Consulta general');
  const [asunto, setAsunto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [captcha, setCaptcha] = useState<CaptchaChallenge>(() => createCaptcha());
  const [captchaInput, setCaptchaInput] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    senderName: string;
    via: 'api' | 'direct';
  } | null>(null);

  const captchaImageUrl = useMemo(() => renderCaptchaPng(captcha), [captcha]);

  const recipientEmail = useMemo(() => {
    const envEmail = import.meta.env.VITE_CONTACT_RECIPIENT_EMAIL;
    if (typeof envEmail === 'string' && EMAIL_PATTERN.test(envEmail.trim())) {
      return envEmail.trim();
    }
    return PROFILE_DATA.recipientEmail;
  }, []);

  const refreshCaptcha = useCallback(() => {
    setCaptcha(createCaptcha());
    setCaptchaInput('');
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);
    setSuccessInfo(null);

    const trimmedName = nombre.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = telefono.trim();
    const trimmedSubject = asunto.trim();
    const trimmedMessage = mensaje.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Por favor, indica tu nombre completo.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMsg('Introduce una dirección de correo electrónico válida.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMsg('El mensaje debe tener al menos 10 caracteres.');
      return;
    }

    const parsedCaptcha = Number.parseInt(captchaInput.trim(), 10);
    if (Number.isNaN(parsedCaptcha) || parsedCaptcha !== captcha.answer) {
      setErrorMsg('La verificación anti-spam no es correcta. Resuelve la operación e inténtalo de nuevo.');
      refreshCaptcha();
      return;
    }

    setSubmitting(true);

    try {
      const requestBody = {
        nombre: trimmedName,
        email: trimmedEmail,
        telefono: trimmedPhone,
        motivo,
        asunto: trimmedSubject,
        mensaje: trimmedMessage,
        _honey: honeypot,
      };

      const sendDirectToFormSubmit = async () => {
        const directPayload: Record<string, string> = {
          name: trimmedName,
          email: trimmedEmail,
          _replyto: trimmedEmail,
          _subject: trimmedSubject
            ? `[Web Miguel Lijo] ${trimmedSubject}`
            : `[Web Miguel Lijo] Nuevo contacto de ${trimmedName}`,
          _template: 'table',
          _captcha: 'false',
          motivo,
          message: trimmedMessage,
        };
        if (trimmedPhone) {
          directPayload.telefono = trimmedPhone;
        }
        if (honeypot) {
          directPayload._honey = honeypot;
        }

        const directResponse = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify(directPayload),
          },
        );

        const directData = (await directResponse.json().catch(() => ({}))) as {
          success?: string | boolean;
          message?: string;
        };
        const rawMsg = typeof directData.message === 'string' ? directData.message : '';

        if (/needs activation|activate form/i.test(rawMsg)) {
          throw new Error(
            `Falta activar el formulario una sola vez: FormSubmit ha enviado un correo a ${recipientEmail}. Abre ese correo y pulsa "Activate Form" para recibir los mensajes.`,
          );
        }

        if (!directResponse.ok || directData.success === false || directData.success === 'false') {
          throw new Error(
            rawMsg ||
              'No se pudo enviar el mensaje en este momento. Puedes usar el botón de respaldo directo.',
          );
        }

        setSuccessInfo({senderName: trimmedName, via: 'direct'});
      };

      let apiResponse: Response | null = null;
      try {
        apiResponse = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(requestBody),
        });
      } catch {
        apiResponse = null;
      }

      if (!apiResponse || apiResponse.status === 404 || apiResponse.status >= 500) {
        await sendDirectToFormSubmit();
      } else {
        const result = (await apiResponse.json().catch(() => ({}))) as {
          success?: boolean;
          needsActivation?: boolean;
          error?: string;
        };

        if (result.needsActivation) {
          throw new Error(
            result.error ||
              `Falta activar el formulario en ${recipientEmail}. Revisa tu correo y pulsa "Activate Form".`,
          );
        }

        if (!apiResponse.ok || !result.success) {
          throw new Error(
            result.error || 'No se pudo completar el envío. Utiliza el correo de respaldo.',
          );
        }

        setSuccessInfo({senderName: trimmedName, via: 'api'});
      }

      setNombre('');
      setEmail('');
      setTelefono('');
      setAsunto('');
      setMensaje('');
      setHoneypot('');
      refreshCaptcha();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al enviar tu mensaje. Inténtalo de nuevo.',
      );
      refreshCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contacto"
      aria-labelledby="contacto-heading"
      className="border-t border-slate-200 bg-slate-50 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#B68938] uppercase">
            04 · Comunicación directa
          </p>
          <h2
            id="contacto-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1F3A] text-balance sm:text-4xl"
          >
            Contacto profesional y{' '}
            <span className="italic font-semibold text-[#334155]">consultas directas</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#4A5568]">
            Si deseas ampliar información sobre mi trayectoria, solicitar referencias de mis etapas
            en seguridad o logística o ponerte en contacto conmigo, puedes utilizar este formulario
            o escribir directamente.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Columna de datos de contacto */}
          <aside className="lg:col-span-5">
            <div className="rounded-xl bg-[#0B1F3A] p-7 text-white sm:p-8">
              <h3 className="font-display text-xl font-bold tracking-tight text-white">
                Datos de contacto
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Información personal y canales de comunicación de{' '}
                <span className="italic text-white">{PROFILE_DATA.fullName}</span>.
              </p>

              <dl className="mt-8 space-y-6 border-t border-white/15 pt-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#E0B358]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-slate-300">Correo electrónico personal</dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${PROFILE_DATA.email}`}
                        className="text-base font-semibold text-white underline decoration-[#E0B358]/60 underline-offset-4 transition-colors duration-150 hover:text-[#E0B358] break-all"
                      >
                        {PROFILE_DATA.email}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#E0B358]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-300">Ámbito geográfico</dt>
                    <dd className="mt-1 text-base font-semibold text-white">
                      {PROFILE_DATA.region}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#E0B358]">
                    <UserCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-300">Situación actual</dt>
                    <dd className="mt-1 text-base font-semibold text-white">
                      {PROFILE_DATA.currentStatus}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-8 border-t border-white/15 pt-6">
                <p className="text-xs leading-relaxed text-slate-300">
                  Canal alternativo de envío directo si tu navegador bloquea formularios externos:
                </p>
                <a
                  href={`mailto:${recipientEmail}?subject=${encodeURIComponent('Contacto desde la web de Miguel Lijo Fernandez')}`}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0B358]"
                >
                  <Mail className="h-4 w-4 text-[#E0B358]" aria-hidden="true" />
                  <span className="truncate">{recipientEmail}</span>
                </a>
              </div>
            </div>
          </aside>

          {/* Columna del formulario original con CAPTCHA */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Formulario de contacto verificado
                  </h3>
                  <p className="text-xs text-[#4A5568]">
                    Todos los campos marcados con <span className="font-semibold text-[#0B1F3A]">*</span> son obligatorios.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155]">
                  <ShieldCheck className="h-4 w-4 text-[#B68938]" aria-hidden="true" />
                  Protegido contra spam
                </span>
              </div>

              {/* Honeypot invisible para bots */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-company-website">No rellenar este campo</label>
                <input
                  id="contact-company-website"
                  name="_honey"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {/* Selector interactivo de motivo */}
              <div className="mb-6">
                <span className="block text-sm font-semibold text-[#1E242B]">
                  Motivo de la consulta
                </span>
                <div
                  role="radiogroup"
                  aria-label="Motivo de la consulta"
                  className="mt-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
                >
                  {INQUIRY_REASONS.map((reason) => {
                    const active = motivo === reason;
                    return (
                      <button
                        key={reason}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setMotivo(reason)}
                        className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A] ${
                          active
                            ? 'bg-[#0B1F3A] text-white'
                            : 'border border-slate-200 bg-slate-50 text-[#334155] hover:border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {reason}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-nombre"
                    className="block text-sm font-semibold text-[#1E242B]"
                  >
                    Nombre completo <span className="text-[#B68938]">*</span>
                  </label>
                  <input
                    id="contact-nombre"
                    name="nombre"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Ej. Jon Etxebarria"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E242B] placeholder:text-slate-400 transition-colors duration-150 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-[#1E242B]"
                  >
                    Correo electrónico <span className="text-[#B68938]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={150}
                    autoComplete="email"
                    placeholder="nombre@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E242B] placeholder:text-slate-400 transition-colors duration-150 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-telefono"
                    className="block text-sm font-semibold text-[#1E242B]"
                  >
                    Teléfono <span className="text-xs font-normal text-[#4A5568]">(opcional)</span>
                  </label>
                  <input
                    id="contact-telefono"
                    name="telefono"
                    type="tel"
                    maxLength={30}
                    autoComplete="tel"
                    placeholder="600 000 000"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E242B] placeholder:text-slate-400 transition-colors duration-150 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-asunto"
                    className="block text-sm font-semibold text-[#1E242B]"
                  >
                    Asunto <span className="text-xs font-normal text-[#4A5568]">(opcional)</span>
                  </label>
                  <input
                    id="contact-asunto"
                    name="asunto"
                    type="text"
                    maxLength={150}
                    placeholder="Motivo breve del mensaje"
                    value={asunto}
                    onChange={(e) => setAsunto(e.target.value)}
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E242B] placeholder:text-slate-400 transition-colors duration-150 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-mensaje"
                  className="block text-sm font-semibold text-[#1E242B]"
                >
                  Mensaje <span className="text-[#B68938]">*</span>
                </label>
                <textarea
                  id="contact-mensaje"
                  name="mensaje"
                  required
                  rows={4}
                  maxLength={3000}
                  placeholder="Escribe aquí tu consulta o mensaje para Miguel Lijo Fernandez..."
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  className="mt-1.5 block w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#1E242B] placeholder:text-slate-400 transition-colors duration-150 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
                />
              </div>

              {/* Captcha de seguridad con mayor espacio y aire visual */}
              <div className="my-7 rounded-xl border border-slate-200 bg-slate-50/90 p-6 sm:p-7">
                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="contact-captcha"
                      className="block text-sm font-semibold text-[#0B1F3A]"
                    >
                      Verificación anti-spam <span className="text-[#B68938]">*</span>
                    </label>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4A5568]">
                      Resuelve esta sencilla operación matemática para confirmar que el envío lo
                      realiza una persona.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    {captchaImageUrl ? (
                      <img
                        src={captchaImageUrl}
                        alt={`Operación de verificación: ${captcha.left} ${captcha.operator} ${captcha.right}`}
                        width={188}
                        height={52}
                        className="h-[52px] w-[188px] rounded-lg border border-slate-300 bg-white select-none"
                      />
                    ) : (
                      <div
                        aria-live="polite"
                        className="inline-flex h-12 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 font-mono text-lg font-semibold tracking-wider text-[#0B1F3A] tabular-nums select-none"
                      >
                        <span>{captcha.left}</span>
                        <span className="text-[#B68938]">{captcha.operator}</span>
                        <span>{captcha.right}</span>
                        <span className="text-slate-400">=</span>
                        <span className="text-slate-400">?</span>
                      </div>
                    )}

                    <input
                      id="contact-captcha"
                      name="captcha"
                      type="text"
                      inputMode="numeric"
                      required
                      maxLength={4}
                      aria-label={`Resultado de ${captcha.left} ${captcha.operator} ${captcha.right}`}
                      placeholder="Resultado"
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      className="h-12 w-28 rounded-lg border border-slate-300 bg-white px-4 text-center font-mono text-base font-semibold text-[#1E242B] tabular-nums placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/15"
                    />

                    <button
                      type="button"
                      onClick={refreshCaptcha}
                      title="Generar otra operación"
                      aria-label="Generar otra operación matemática"
                      className="inline-flex h-12 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-[#334155] whitespace-nowrap transition-colors duration-150 hover:bg-slate-100 hover:text-[#0B1F3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
                    >
                      <RefreshCw className="h-4 w-4 text-[#B68938]" aria-hidden="true" />
                      <span>Cambiar</span>
                    </button>
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-5 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                    <p className="font-medium">{errorMsg}</p>
                  </div>
                  <div className="pl-7">
                    <a
                      href={`mailto:${recipientEmail}`}
                      className="inline-flex items-center gap-2 rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-900 transition-colors hover:bg-red-100"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Escribir a {recipientEmail}</span>
                    </a>
                  </div>
                </div>
              )}

              {successInfo && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-5 flex flex-col gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold">
                        Gracias, {successInfo.senderName}. Tu mensaje ha sido enviado correctamente.
                      </p>
                      <p className="mt-1 text-xs text-emerald-900">
                        {successInfo.via === 'direct'
                          ? 'Enviado directamente al buzón de recepción.'
                          : 'Procesado y remitido correctamente al destinatario.'}
                      </p>
                    </div>
                  </div>
                  <div className="pl-7">
                    <a
                      href={`mailto:${recipientEmail}`}
                      className="inline-flex items-center gap-2 rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-100"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Respaldo directo: {recipientEmail}</span>
                    </a>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#132D4F] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
                >
                  <Send className="h-4 w-4 text-[#E0B358]" aria-hidden="true" />
                  <span>{submitting ? 'Enviando mensaje...' : 'Enviar consulta ahora'}</span>
                </button>

                <a
                  href={`mailto:${recipientEmail}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#334155] whitespace-nowrap transition-colors duration-150 hover:border-[#0B1F3A] hover:text-[#0B1F3A]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#B68938]" aria-hidden="true" />
                  <span>{recipientEmail}</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
