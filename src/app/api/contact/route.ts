import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, validateContactPayload } from '@/lib/contact-validation';

const MAX_BODY_BYTES = 4096;

export async function POST(req: NextRequest) {
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (!accessKey) {
    return NextResponse.json(
      { success: false, message: 'Contact form is temporarily unavailable.' },
      { status: 503 }
    );
  }

  const forwarded = req.headers.get('x-forwarded-for');
  const clientIp = forwarded?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
    );
  }

  let rawBody: string;
  try {
    rawBody = await req.text();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 });
  }

  if (rawBody.length > MAX_BODY_BYTES) {
    return NextResponse.json({ success: false, message: 'Payload too large.' }, { status: 413 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ success: false, message: 'Malformed JSON payload.' }, { status: 400 });
  }

  const validation = validateContactPayload(parsed);
  if (!validation.ok) {
    return NextResponse.json({ success: false, message: validation.error }, { status: 400 });
  }
  if (validation.isBot) {
    return NextResponse.json({ success: true }, { status: 200 });
  }

  const messageText = validation.note
    ? `Visitor email: ${validation.email}\n\nNote:\n${validation.note}`
    : `Hello Ujjwal,\n\nA visitor has reached out via your portfolio contact form:\nEmail: ${validation.email}\n\nYou can reply directly to this email to connect with them.`;

  try {
    const upstream = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: accessKey,
        email: validation.email,
        subject: `Portfolio Contact from ${validation.email}`,
        message: messageText,
        from_name: 'Portfolio Contact Form',
      }),
      signal: AbortSignal.timeout(10000),
    });

    const data = (await upstream.json()) as { success?: boolean };
    if (!upstream.ok || !data.success) {
      return NextResponse.json(
        { success: false, message: 'Unable to deliver message right now. Please try again.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Delivery timed out. Please try emailing directly.' },
      { status: 504 }
    );
  }
}
