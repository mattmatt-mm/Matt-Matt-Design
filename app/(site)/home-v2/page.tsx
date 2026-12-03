import { permanentRedirect } from "next/navigation";
import { V2_ROOT } from "@/lib/site-version";

export default function HomeV2Redirect() {
  permanentRedirect(V2_ROOT);
}
