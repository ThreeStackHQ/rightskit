// Resend is initialized lazily inside each function that uses it.
// Do NOT create a module-level singleton — it breaks edge/serverless cold starts.
// Import and instantiate Resend directly where needed:
//   const { Resend } = await import('resend');
//   const resend = new Resend(process.env.RESEND_API_KEY!);
export {};
