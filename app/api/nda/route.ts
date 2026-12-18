import { after } from "next/server";
import { jsonBody, reply } from "../../../server/delivery/http";
import { trustedOrigin } from "../../../server/auth/microsoft";
import { NdaError } from "../../../server/nda/store";
import { customerSign, notifyCountersign, requestCode, verifyCode } from "../../../server/nda/workflow";

export async function POST(request: Request) {
  if (!trustedOrigin(request)) return reply({ error: "invalid_origin" }, 403);
  let body;
  try {
    body = await jsonBody(request, 4096);
  } catch {
    return reply({ error: "invalid" }, 400);
  }
  try {
    if (body?.action === "code" && typeof body.token === "string") {
      await requestCode(body.token);
      return reply({ sent: true });
    }
    if (body?.action === "verify" && typeof body.token === "string" && typeof body.code === "string")
      return reply(await verifyCode(body.token, body.code));
    if (body?.action === "sign" && typeof body.access === "string" && typeof body.digest === "string") {
      const { signed, reference, id, caseId } = await customerSign(
        body.access, body.digest, body.name, body.title, body.place, body.consent === true,
      );
      after(async () => {
        try {
          await notifyCountersign(caseId, id);
        } catch {
          console.error("NDA countersign notification not confirmed", id);
        }
      });
      return reply({ signed, reference });
    }
    return reply({ error: "invalid" }, 400);
  } catch (error) {
    return error instanceof NdaError ? reply({ error: "invalid" }, 409) : reply({ error: "unavailable" }, 503);
  }
}
