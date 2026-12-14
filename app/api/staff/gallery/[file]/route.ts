import { getCloudflareContext } from "@opennextjs/cloudflare";
import { resolveActor } from "../../../../lib/staff-auth.mjs";
import { galleryResponse } from "../../../../lib/gallery.mjs";

export async function GET(request: Request, ctx: {params: Promise<{file: string}>}) {
  const actor = await resolveActor(request);
  if (actor?.role !== "admin") return new Response(null, {status:403, headers:{"Cache-Control":"private, no-store"}});
  const {env} = await getCloudflareContext({async:true});
  return galleryResponse(actor.role, (await ctx.params).file, env.MEDIA, request.headers.get("range"));
}
