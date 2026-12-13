// crypto.randomUUID is available on https and localhost (all Vercel deployments).
export const uid = () => crypto.randomUUID();
