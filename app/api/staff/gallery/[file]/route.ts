import { getCloudflareContext } from "@opennextjs/cloudflare";
import { resolveActor } from "../../../../lib/staff-auth.mjs";
import { galleryResponse } from "../../../../lib/gallery.mjs";

export async function GET(request: Request, ctx: {params: Promise<{file: string}>}) {
  const actor = await resolveActor(request);
  if (actor?.role !== "admin") return new Response(null, {status:403, headers:{"Cache-Control":"private, no-store"}});
  const {env} = await getCloudflareContext({async:true});
  const { MEDIA } = env as { MEDIA?: Parameters<typeof galleryResponse>[2] };
  if (!MEDIA) return new Response(null, {status:503, headers:{"Cache-Control":"private, no-store"}});
  return galleryResponse(actor.role, (await ctx.params).file, MEDIA, request.headers.get("range"));
}
