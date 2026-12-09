// netlify/functions/fetch-meta.js
const JSON_HEADERS = { 'Content-Type': 'application/json' };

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

function decodeEscapedUrl(str = '') {
  return str
    .replace(/\\u0026/g, '&')
    .replace(/\\\//g, '/')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

function extractYouTubeId(url) {
  const match = url.match(
    /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

function extractInstagramCode(url) {
  const match = url.match(/instagram\.com\/(?:reel|reels|p)\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

async function mirrorMediaToSupabase(mediaUrl, folder, slug, kind = 'image') {
  const supabaseUrl = cleanEnv(
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  ).replace(/\/+$/, '');
  const serviceRoleKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!supabaseUrl || !serviceRoleKey || !mediaUrl) return '';

  const isVideo = kind === 'video';
  const maxBytes = isVideo ? 18 * 1024 * 1024 : 6 * 1024 * 1024;

  try {
    const res = await fetch(mediaUrl, {
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: isVideo
          ? 'video/mp4,video/webm,video/*;q=0.9,*/*;q=0.8'
          : 'image/webp,image/apng,image/*,*/*;q=0.8',
      },
    });

    if (!res.ok) return '';

    const contentType = res.headers.get('content-type') || '';
    if (isVideo && !contentType.startsWith('video/')) return '';
    if (!isVideo && !contentType.startsWith('image/')) return '';

    const ext = isVideo
      ? contentType.includes('webm')
        ? 'webm'
        : 'mp4'
      : contentType.includes('webp')
      ? 'webp'
      : contentType.includes('png')
      ? 'png'
      : 'jpg';

    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 1024 || buffer.length > maxBytes) return '';

    const objectPath = `${folder}/${slug}-${Date.now()}.${ext}`;
    const uploadHeaders = {
      'Content-Type': contentType,
      apikey: serviceRoleKey,
      'x-upsert': 'true',
    };
    if (!serviceRoleKey.startsWith('sb_secret_')) {
      uploadHeaders.Authorization = `Bearer ${serviceRoleKey}`;
    }

    const uploadRes = await fetch(
      `${supabaseUrl}/storage/v1/object/thumbnails/${objectPath}`,
      {
        method: 'POST',
        headers: uploadHeaders,
        body: buffer,
      }
    );

    if (!uploadRes.ok) return '';

    return `${supabaseUrl}/storage/v1/object/public/thumbnails/${objectPath}`;
  } catch {
    return '';
  }
}

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' });
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body.' });
  }

  const url = String(body.url || '').trim();
  if (!url) {
    return jsonResponse(400, { error: 'URL is required.' });
  }

  try {
    // 1. YouTube Shorts / Video
    const ytId = extractYouTubeId(url);
    if (ytId) {
      let title = '';
      try {
        const oembed = await fetch(
          `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
        );
        if (oembed.ok) {
          const data = await oembed.json();
          title = data.title || '';
        }
      } catch {
        // Ignore oEmbed failure
      }

      const rawThumb = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
      const mirrored = await mirrorMediaToSupabase(
        rawThumb,
        'covers',
        `yt-${ytId}`,
        'image'
      );

      return jsonResponse(200, {
        title,
        description: '',
        thumbnail_url: mirrored || rawThumb,
        preview_clip_url: '',
      });
    }

    // 2. Instagram Reel / Post
    const igCode = extractInstagramCode(url);
    if (igCode) {
      const candidateImages = [];
      const candidateVideos = [];
      let rawCaption = '';

      for (const endpoint of [
        `https://www.instagram.com/reel/${igCode}/embed/captioned/`,
        `https://www.instagram.com/p/${igCode}/embed/captioned/`,
      ]) {
        try {
          const pageRes = await fetch(endpoint, {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
              'Accept-Language': 'en-US,en;q=0.9',
            },
          });
          const html = await pageRes.text();

          const imgPatterns = [
            /"display_url"\s*:\s*"([^"]+)"/i,
            /"thumbnail_src"\s*:\s*"([^"]+)"/i,
            /class="EmbeddedMediaImage"[^>]+src="([^"]+)"/i,
            /<img[^>]+src="(https:\/\/[^"]*cdninstagram[^"]+)"/i,
            /property="og:image"\s+content="([^"]+)"/i,
          ];

          for (const rx of imgPatterns) {
            const m = html.match(rx);
            if (m?.[1]) candidateImages.push(decodeEscapedUrl(m[1]));
          }

          const vidPatterns = [
            /"video_url"\s*:\s*"([^"]+)"/i,
            /<video[^>]+src="([^"]+)"/i,
            /property="og:video(?::secure_url)?"\s+content="([^"]+)"/i,
          ];

          for (const rx of vidPatterns) {
            const m = html.match(rx);
            if (m?.[1]) candidateVideos.push(decodeEscapedUrl(m[1]));
          }

          if (!rawCaption) {
            const capMatch =
              html.match(/class="Caption"[^>]*>([\s\S]*?)<\/div>/i) ||
              html.match(/property="og:description"\s+content="([^"]+)"/i);
            if (capMatch?.[1]) {
              rawCaption = decodeEscapedUrl(capMatch[1].replace(/<[^>]+>/g, ' '))
                .replace(/\s+/g, ' ')
                .trim();
            }
          }

          if (candidateImages.length > 0 || candidateVideos.length > 0) break;
        } catch {
          // Try next endpoint
        }
      }

      candidateImages.push(`https://www.instagram.com/p/${igCode}/media/?size=l`);

      let mirroredCover = '';
      for (const candidate of candidateImages) {
        mirroredCover = await mirrorMediaToSupabase(
          candidate,
          'covers',
          `ig-${igCode}`,
          'image'
        );
        if (mirroredCover) break;
      }

      let mirroredClip = '';
      for (const candidate of candidateVideos) {
        mirroredClip = await mirrorMediaToSupabase(
          candidate,
          'clips',
          `ig-${igCode}`,
          'video'
        );
        if (mirroredClip) break;
      }

      return jsonResponse(200, {
        title: rawCaption ? rawCaption.slice(0, 72) : '',
        description: rawCaption ? rawCaption.slice(0, 180) : '',
        thumbnail_url: mirroredCover,
        preview_clip_url: mirroredClip,
      });
    }

    return jsonResponse(200, {
      title: '',
      description: '',
      thumbnail_url: '',
      preview_clip_url: '',
    });
  } catch (err) {
    return jsonResponse(500, {
      error: err?.message || 'Unable to read link metadata.',
    });
  }
};