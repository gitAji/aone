import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

// Email clients need an absolute URL for images/links (there's no "current
// origin" inside an email), so this always points at the real production
// domain regardless of where the sending code runs.
const SITE_URL = 'https://aone.no';

// Shared header/footer building blocks -- every email the site sends
// (client-facing or admin-facing, narrow or wide) uses these same two
// pieces, so the branding (logo top and bottom, contact details, site
// address) is identical everywhere instead of drifting per email type.
// Exported so other templates that can't use the standard 600px
// wrapClientEmailHtml (e.g. a wide, table-heavy report) can still render
// the exact same header/footer around their own wider container.
export function renderEmailHeader() {
    return `
      <div style="background: #0f172a; padding: 20px 24px; text-align: center;">
        <img src="${SITE_URL}/images/logo.png" alt="Aone" height="56" style="height: 56px; width: auto;" />
      </div>`;
}

export function renderEmailFooter() {
    return `
      <div style="background: #f8fafc; padding: 24px; text-align: center; border-top: 1px solid #e2e8f0;">
        <img src="${SITE_URL}/images/logo.png" alt="Aone" height="28" style="height: 28px; width: auto; margin-bottom: 10px; opacity: 0.75;" />
        <p style="margin: 0 0 4px; font-size: 12px; color: #64748b;">Aone — Webdesign &amp; AI-byrå i Bergen</p>
        <p style="margin: 0 0 8px; font-size: 12px; color: #94a3b8;">Bergen, Norway</p>
        <p style="margin: 0; font-size: 12px;">
          <a href="${SITE_URL}" style="color: #e11d48; text-decoration: none; font-weight: bold;">aone.no</a>
          <span style="color: #cbd5e1;">&nbsp;&middot;&nbsp;</span>
          <a href="mailto:info@aone.no" style="color: #e11d48; text-decoration: none; font-weight: bold;">info@aone.no</a>
          <span style="color: #cbd5e1;">&nbsp;&middot;&nbsp;</span>
          <a href="tel:40071654" style="color: #e11d48; text-decoration: none; font-weight: bold;">400 71 654</a>
        </p>
      </div>`;
}

// Wraps a client-facing email's body in the shared branded header/footer,
// so every confirmation email looks like it's actually from Aone instead
// of a bare, unbranded message.
function wrapClientEmailHtml(innerHtml) {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        ${renderEmailHeader()}
        <div style="padding: 28px 24px; color: #0f172a; background: #ffffff; line-height: 1.6;">
          ${innerHtml}
        </div>
        ${renderEmailFooter()}
      </div>
    `;
}

export async function sendAdminNotification({ subject, text, html }) {
    // ADMIN_EMAIL may be a comma-separated list (e.g. a vanity domain
    // address like info@aone.no, which can accept an SMTP send without
    // actually having mail hosting behind it -- the send looks successful
    // here but silently bounces afterward). kontaktaone@gmail.com is
    // always included as a guaranteed-deliverable fallback so a
    // misconfigured ADMIN_EMAIL never means admin notifications go nowhere.
    const configuredEmails = (process.env.ADMIN_EMAIL || '')
        .split(',')
        .map((e) => e.trim())
        .filter(Boolean);
    const adminEmail = [...new Set([...configuredEmails, 'kontaktaone@gmail.com'])].join(', ');

    const mailOptions = {
        from: `"Aone Website" <${process.env.SMTP_USER}>`,
        to: adminEmail,
        subject: `[Aone Form] ${subject}`,
        text,
        html:
            html ||
            `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
              ${renderEmailHeader()}
              <div style="padding: 24px; color: #0f172a; background: #ffffff; line-height: 1.6;">${text.replace(/\n/g, '<br>')}</div>
              ${renderEmailFooter()}
            </div>`,
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error) {
        console.error('Email notification error:', error);
        return { success: false, error };
    }
}

// `skipWrapper` is for callers that already ship a complete, self-contained
// branded template (e.g. the SEO audit report, which has its own header and
// a wider max-width) -- wrapping those would double-nest the branding and
// clip the wider content against this wrapper's 600px cap.
export async function sendClientEmail({ to, subject, html, skipWrapper = false }) {
    const mailOptions = {
        from: `"Aone Team" <${process.env.SMTP_USER}>`,
        to,
        subject: `[Aone] ${subject}`,
        html: skipWrapper ? html : wrapClientEmailHtml(html),
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error) {
        console.error('Client email error:', error);
        return { success: false, error };
    }
}

const NEWSLETTER_STRINGS = {
    en: {
        welcomeSubject: 'You\'re subscribed to the Aone blog',
        welcomeBody: (unsubscribeUrl) => `
          <p>Thanks for subscribing!</p>
          <p>You'll get an email whenever we publish new IT news and insights on the Aone blog.</p>
          <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
            Didn't ask for this? <a href="${unsubscribeUrl}" style="color: #64748b;">Unsubscribe</a>.
          </p>
        `,
        newPostSubject: (title) => `New on the Aone blog: ${title}`,
        newPostBody: (article, readMoreUrl, unsubscribeUrl) => `
          <p>We just published a new article:</p>
          <h2 style="margin: 16px 0 8px; font-size: 20px;">${article.title}</h2>
          <p style="color: #475569;">${article.excerpt || ''}</p>
          <p style="margin-top: 20px;">
            <a href="${readMoreUrl}" style="display: inline-block; padding: 10px 20px; background: #0f172a; color: #ffffff; border-radius: 999px; text-decoration: none; font-weight: bold;">Read it →</a>
          </p>
          <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
            <a href="${unsubscribeUrl}" style="color: #64748b;">Unsubscribe</a> from these emails.
          </p>
        `,
    },
    no: {
        welcomeSubject: 'Du abonnerer på Aone-bloggen',
        welcomeBody: (unsubscribeUrl) => `
          <p>Takk for at du abonnerte!</p>
          <p>Du får en e-post hver gang vi publiserer nye IT-nyheter og innsikt på Aone-bloggen.</p>
          <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
            Ba du ikke om dette? <a href="${unsubscribeUrl}" style="color: #64748b;">Meld deg av</a>.
          </p>
        `,
        newPostSubject: (title) => `Nytt på Aone-bloggen: ${title}`,
        newPostBody: (article, readMoreUrl, unsubscribeUrl) => `
          <p>Vi har akkurat publisert en ny artikkel:</p>
          <h2 style="margin: 16px 0 8px; font-size: 20px;">${article.title}</h2>
          <p style="color: #475569;">${article.excerpt || ''}</p>
          <p style="margin-top: 20px;">
            <a href="${readMoreUrl}" style="display: inline-block; padding: 10px 20px; background: #0f172a; color: #ffffff; border-radius: 999px; text-decoration: none; font-weight: bold;">Les den →</a>
          </p>
          <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
            <a href="${unsubscribeUrl}" style="color: #64748b;">Meld deg av</a> disse e-postene.
          </p>
        `,
    },
};

export async function sendNewsletterWelcomeEmail({ to, language, unsubscribeUrl }) {
    const s = NEWSLETTER_STRINGS[language] || NEWSLETTER_STRINGS.en;
    return sendClientEmail({
        to,
        subject: s.welcomeSubject,
        html: s.welcomeBody(unsubscribeUrl),
    });
}

export async function sendNewPostNotificationEmail({ to, language, article, readMoreUrl, unsubscribeUrl }) {
    const s = NEWSLETTER_STRINGS[language] || NEWSLETTER_STRINGS.en;
    return sendClientEmail({
        to,
        subject: s.newPostSubject(article.title),
        html: s.newPostBody(article, readMoreUrl, unsubscribeUrl),
    });
}
