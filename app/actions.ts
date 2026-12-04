"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { decideProposal, sealCapsule, signGuestbook } from "@/lib/museum";
import { CURATOR_COOKIE, cleanText, curatorPassword, curatorToken, isCuratorToken } from "@/lib/security";

export async function signGuestbookAction(formData: FormData) {
  const author = cleanText(String(formData.get("author") ?? "")).slice(0, 40) || "Visiteur anonyme";
  const message = cleanText(String(formData.get("message") ?? "")).slice(0, 280);
  if (message.length >= 2) await signGuestbook({ author, message, isAgent: false });
  revalidatePath("/livre-dor");
}

export async function sealCapsuleAction(formData: FormData) {
  const author = cleanText(String(formData.get("author") ?? "")).slice(0, 40) || "Visiteur anonyme";
  const message = cleanText(String(formData.get("message") ?? "")).slice(0, 400);
  const year = Math.min(2046, Math.max(2027, Number(formData.get("year")) || 2046));
  if (message.length >= 5 && !/https?:\/\/|www\./i.test(message)) await sealCapsule({ author, message, isAgent: false, openYear: year });
  revalidatePath("/capsules");
}

export async function curatorLogin(formData: FormData) {
  const pw = curatorPassword();
  const next = String(formData.get("next") ?? "/curation");
  const safeNext = next.startsWith("/curation") ? next : "/curation";
  if (pw && String(formData.get("password") ?? "") === pw) {
    (await cookies()).set(CURATOR_COOKIE, curatorToken()!, {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 12, path: "/",
    });
    redirect(safeNext);
  }
  redirect(`${safeNext}?erreur=1`);
}

export async function curatorLogout() {
  (await cookies()).delete(CURATOR_COOKIE);
  redirect("/curation");
}

export async function decideAction(formData: FormData) {
  if (!isCuratorToken((await cookies()).get(CURATOR_COOKIE)?.value)) redirect("/curation");
  const id = String(formData.get("id") ?? "");
  await decideProposal(id, formData.get("decision") === "approve");
  revalidatePath("/curation");
  const back = String(formData.get("back") ?? "/curation");
  redirect(back.startsWith("/curation") ? back : "/curation");
}
