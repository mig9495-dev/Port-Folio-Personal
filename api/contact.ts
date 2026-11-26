import type {IncomingMessage, ServerResponse} from 'node:http';

const DEFAULT_RECIPIENT = 'mig9495@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

function cleanSingleLine(value: unknown, maxLength: number): string {
  return cleanText(value, maxLength).replace(/[\r\n]+/g, ' ');
}

function resolveReferer(req: VercelRequest): string {
  const referer = req.headers.referer;
  if (typeof referer === 'string' && /^https:\/\/(?!localhost|127\.0\.0\.1)/i.test(referer)) {
    return referer;
  }
  const origin = req.headers.origin;
  if (typeof origin === 'string' && /^https:\/\/(?!localhost|127\.0\.0\.1)/i.test(origin)) {
    return `${origin}/`;
  }
  if (process.env.APP_URL && /^https?:\/\//i.test(process.env.APP_URL)) {
    return process.env.APP_URL;
  }
  if (typeof referer === 'string' && /^https?:\/\//i.test(referer)) {
    return referer;
  }
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  if (typeof host === 'string' && host.length > 0) {
    return `${proto}://${host}/`;
  }
  return 'https://vercel.app/';
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    const parsed = JSON.parse(req.body);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > 32 * 1024) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  const parsed = JSON.parse(raw);
  return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({error: 'Método no permitido. Utiliza POST.'});
    return;
  }

  try {
    const body = await readJsonBody(req);

    // Honeypot anti-spam check
    const honey = cleanSingleLine(body._honey, 100);
    if (honey.length > 0) {
      res.status(200).json({success: true, message: 'Mensaje procesado.'});
      return;
    }

    const nombre = cleanSingleLine(body.nombre, 100);
    const email = cleanSingleLine(body.email, 150);
    const telefono = cleanSingleLine(body.telefono, 30);
    const motivo = cleanSingleLine(body.motivo, 80);
    const asunto = cleanSingleLine(body.asunto, 150);
    const mensaje = cleanText(body.mensaje, 3000);

    if (nombre.length < 2) {
      res.status(400).json({error: 'Introduce tu nombre completo (mínimo 2 caracteres).'});
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({error: 'Introduce un correo electrónico válido.'});
      return;
    }
    if (mensaje.length < 10) {
      res.status(400).json({error: 'El mensaje debe contener al menos 10 caracteres.'});
      return;
    }

    const configuredRecipient = cleanSingleLine(
      process.env.CONTACT_RECIPIENT_EMAIL || DEFAULT_RECIPIENT,
      150,
    );
    const recipientEmail = EMAIL_REGEX.test(configuredRecipient)
      ? configuredRecipient
      : DEFAULT_RECIPIENT;

    const formSubmitUrl = `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`;
    const referer = resolveReferer(req);
    let originHeader = referer;
    try {
      originHeader = new URL(referer).origin;
    } catch {
      originHeader = referer;
    }

    const payload: Record<string, string> = {
      name: nombre,
      email,
      _replyto: email,
      _subject: asunto
        ? `[Web Miguel Lijo] ${asunto}`
        : `[Web Miguel Lijo] Nuevo contacto de ${nombre}`,
      _template: 'table',
      _captcha: 'false',
      message: mensaje,
    };

    if (telefono) payload.telefono = telefono;
    if (motivo) payload.motivo = motivo;

    const userAgent =
      cleanSingleLine(req.headers['user-agent'], 300) ||
      'Mozilla/5.0 (compatible; PortfolioContact/1.0)';

    const upstream = await fetch(formSubmitUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Referer: referer,
        Origin: originHeader,
        'User-Agent': userAgent,
      },
      body: JSON.stringify(payload),
    });

    const data = (await upstream.json().catch(() => ({}))) as {success?: string | boolean; message?: string};
    const rawMessage = typeof data.message === 'string' ? data.message : '';

    if (/needs activation|activate form/i.test(rawMessage)) {
      res.status(422).json({
        needsActivation: true,
        error: `Falta activar el formulario una sola vez: FormSubmit ha enviado un correo a ${recipientEmail}. Abre ese mensaje y pulsa "Activate Form" para recibir los envíos automáticamente.`,
      });
      return;
    }

    if (!upstream.ok || data.success === false || data.success === 'false') {
      res.status(502).json({
        error:
          rawMessage ||
          'No se pudo completar el envío en este momento. Inténtalo de nuevo o usa el correo de respaldo.',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Mensaje enviado correctamente.',
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      res.status(413).json({error: 'El mensaje enviado supera el tamaño permitido.'});
      return;
    }
    res.status(400).json({error: 'Datos de formulario inválidos.'});
  }
}
