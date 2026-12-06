export const staffDevIdentityEnabled: boolean;

export function resolveIdentity(request: Pick<Request, "headers">, onDenial?: (reason: string) => void):
  Promise<{ subject: string; email: string | null } | null>;
