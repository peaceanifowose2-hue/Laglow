// Run explicitly on the server/build machine. Never prints credentials, prompts or model output.
const key = process.env.GEMINI_API_KEY?.trim();
const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const report = { configured: Boolean(key), model };
if (key) {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with the word connected.' }] }], generationConfig: { maxOutputTokens: 32 } }),
    });
    report.httpStatus = response.status;
    const body = await response.json().catch(() => ({}));
    report.providerStatus = body.error?.status || (response.ok ? 'OK' : 'UNKNOWN');
    const details = Array.isArray(body.error?.details) ? body.error.details : [];
    const safeEnum = s => typeof s === 'string' && /^[A-Za-z0-9_.:/ -]{1,180}$/.test(s) ? s : undefined;
    report.reasons = details.map(d => safeEnum(d.reason)).filter(Boolean);
    report.quota = details.flatMap(d => Array.isArray(d.violations) ? d.violations : []).map(v => ({ metric: safeEnum(v.quotaMetric), id: safeEnum(v.quotaId), value: safeEnum(String(v.quotaValue ?? '')) }));
    report.retryDelay = details.map(d => safeEnum(d.retryDelay)).find(Boolean);
    report.generatedContent = Boolean(body.candidates?.some(c => c.content?.parts?.some(p => typeof p.text === 'string' && p.text.trim())));
  } catch {
    report.providerStatus = 'NETWORK_OR_TIMEOUT';
  }
}
console.log('LAGLOW_AI_DIAGNOSTIC ' + JSON.stringify(report));
