import { redirect } from "next/navigation";

/** The Academy is /learn; /academy is linked from the school pages and must not 404. */
export default function Academy() {
  redirect("/learn");
}
