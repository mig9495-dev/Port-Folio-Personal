import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer as createViteServer} from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_RECIPIENT = 'mig9495@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PORT = Number(process.env.PORT) || 3000;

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

function resolveReferer(req: express.Request): string {
  const referer = req.get('referer');
  if (referer && /^https:\/\/(?!localhost|127\.0\.0\.1)/i.test(referer)) {
    return referer;
  }
  const origin = req.get('origin');
  if (origin && /^https:\/\/(?!localhost|127\.0\.0\.1)/i.test(origin)) {
    return `${origin}/`;
  }
  if (process.env.APP_URL && /^https?:\/\//i.test(process.env.APP_URL)) {
    return process.env.APP_URL;
  }
  if (referer && /^https?:\/\//i.test(referer)) {
    return referer;
  }
  const host = req.get('x-forwarded-host') || req.get('host');
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  if (host) {
    return `${proto}://${host}/`;
  }
  return 'http://localhost:3000/';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '32kb'}));

  app.post('/api/contact', async (req, res) => {
    try {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;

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
        cleanSingleLine(req.get('user-agent'), 300) ||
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

      const data = (await upstream.json().catch(() => ({}))) as {
        success?: string | boolean;
        message?: string;
      };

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
    } catch {
      res.status(500).json({
        error: 'Error interno al procesar el envío del formulario.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build no encontrado.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
