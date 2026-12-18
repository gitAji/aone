// Pushes a newsletter subscriber into Aone's own CRM (crm.aone.no) so it can
// run its own "offer" email campaigns against them -- this site's job is
// only to hand the contact over, not to send marketing/offer emails itself.
//
// CRM_API_URL / CRM_API_KEY are not configured yet -- the exact endpoint,
// payload shape and auth scheme below are a reasonable placeholder, not a
// verified contract with the real CRM. Until those env vars are set (and
// this function's request shape is confirmed against the actual CRM API),
// this silently no-ops so subscribing still works end-to-end; it never
// blocks or fails a subscription over a missing/wrong CRM integration.
export async function pushSubscriberToCrm({ email, language, source }) {
    const apiUrl = process.env.CRM_API_URL;
    const apiKey = process.env.CRM_API_KEY;

    if (!apiUrl || !apiKey) {
        console.warn('CRM_API_URL/CRM_API_KEY not configured -- skipping CRM push for', email);
        return { success: false, skipped: true };
    }

    try {
        const res = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({ email, language, source, tags: ['newsletter'] }),
        });
        if (!res.ok) throw new Error(`CRM API responded with HTTP ${res.status}`);
        return { success: true };
    } catch (err) {
        console.error('Failed to push subscriber to CRM:', err);
        return { success: false, error: err.message };
    }
}
