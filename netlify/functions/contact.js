// netlify/functions/contact.js
const JSON_HEADERS = {
  'Content-Type': 'application/json',
};

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: JSON_HEADERS,
    body: JSON.stringify(payload),
  };
}

function cleanEnv(val) {
  return String(val || '')
    .trim()
    .replace(/^['"]|['"]$/g, '');
}

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' });
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid request payload.' });
  }

  // Silently accept honeypot triggers
  if (body.website && String(body.website).trim() !== '') {
    return jsonResponse(200, {
      message: 'Thank you! Your campaign brief has been received.',
    });
  }

  const name = String(body.name || '').trim();
  const brand_company = String(body.brand_company || '').trim();
  const email = String(body.email || '').trim();
  const collaboration_type = String(body.collaboration_type || '').trim();
  const message = String(body.message || '').trim();

  if (!name) {
    return jsonResponse(400, { error: 'Please enter your name.' });
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse(400, { error: 'Please enter a valid work email address.' });
  }

  if (!collaboration_type) {
    return jsonResponse(400, { error: 'Please select a collaboration type.' });
  }

  if (!message || message.length < 5) {
    return jsonResponse(400, {
      error: 'Please include a short campaign brief (at least 5 characters).',
    });
  }

  const supabaseUrl = cleanEnv(
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  ).replace(/\/+$/, '');
  const serviceRoleKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(500, {
      error: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.',
    });
  }

  try {
    const headers = {
      'Content-Type': 'application/json',
      apikey: serviceRoleKey,
      Prefer: 'return=minimal',
    };

    // Legacy JWT service_role keys require Authorization Bearer; sb_secret_ uses apikey via gateway
    if (!serviceRoleKey.startsWith('sb_secret_')) {
      headers.Authorization = `Bearer ${serviceRoleKey}`;
    }

    const res = await fetch(`${supabaseUrl}/rest/v1/enquiries`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name,
        brand_company: brand_company || null,
        email,
        collaboration_type,
        message,
        status: 'new',
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Supabase REST insert error:', res.status, errText);
      return jsonResponse(500, {
        error: `Database error (${res.status}): ${errText || 'Could not save brief.'}`,
      });
    }

    return jsonResponse(200, {
      message: 'Thank you! Your campaign brief has been sent.',
    });
  } catch (err) {
    console.error('Unexpected contact handler error:', err);
    return jsonResponse(500, {
      error: `Function error: ${err?.message || 'Unexpected failure'}`,
    });
  }
};