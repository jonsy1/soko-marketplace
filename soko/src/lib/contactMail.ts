import { Resend } from 'resend';

const FROM_ADDRESS = 'Soko <notifications@sokotz.com>';
const TO_ADDRESS = process.env.CONTACT_TO_EMAIL || 'jonson.jackson06@gmail.com';

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Returns true only when the email was really accepted for sending.
export async function sendContactMessage(params: {
  name: string;
  email: string;
  message: string;
}): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.error('Contact form: RESEND_API_KEY is not set.');
    return false;
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: FROM_ADDRESS,
      to: TO_ADDRESS,
      replyTo: params.email,
      subject: `Soko contact form: ${params.name.slice(0, 60)}`,
      html: `
        <div style="font-family: sans-serif; max-width: 520px;">
          <h2>New message from the Soko contact form</h2>
          <p><strong>Name:</strong> ${escapeHtml(params.name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(params.email)}</p>
          <p><strong>Message:</strong></p>
          <p style="white-space: pre-wrap;">${escapeHtml(params.message)}</p>
        </div>
      `,
    });
    if (error) {
      console.error('Contact form: email failed:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Contact form: email error:', err);
    return false;
  }
}