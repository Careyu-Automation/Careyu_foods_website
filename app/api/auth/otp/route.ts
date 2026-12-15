import { assertSameOrigin, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { requestOtp } from "@/lib/otp";
import { otpRequestSchema } from "@/lib/validators";

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return Response.json({ message: "Blocked." }, { status: 403 });
  const parsed = otpRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "Enter a phone number." }, { status: 400 });
  if (!(await rateLimit(`otp:${parsed.data.phone}`, 5, 60 * 60 * 1000))) {
    return Response.json({ message: "Too many codes for this number." }, { status: 429 });
  }
  if (!(await rateLimit(`otp-ip:${clientIp(req)}`, 10, 60 * 60 * 1000))) {
    return Response.json({ message: "Too many codes from this network." }, { status: 429 });
  }
  const result = await requestOtp(parsed.data.phone);
  if (!result.ok) return Response.json({ message: "Database is not connected." }, { status: 503 });
  return Response.json({ ok: true, devCode: result.devCode });
}
