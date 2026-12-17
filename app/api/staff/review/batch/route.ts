import "server-only";
import { currentStaffActor, sameOriginOk } from "../../../../lib/staff-auth.mjs";
import { handleBatchReview } from "../../../../lib/review-flow.mjs";
import { staffLessons } from "../../../../lib/staff-lesson-repo";

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return Response.json({ error: "Cross-origin request refused." }, { status: 403 });
  return handleBatchReview(request, staffLessons, await currentStaffActor(request));
}
