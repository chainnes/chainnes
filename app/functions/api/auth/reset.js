import { json } from "../../_lib/http.js";

export async function onRequestPost() {
  return json({
    ok: false,
    stubbed: true,
    message: "Password reset is not sending email yet. Contact the studio if you cannot sign in."
  }, 501);
}
