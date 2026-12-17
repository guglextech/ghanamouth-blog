"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { ARTICLES_CACHE_TAG } from "@/lib/content/repository";
import {
  checkStudioPassword,
  clearStudioSession,
  isStudioAuthed,
  setStudioSession,
} from "@/lib/studio/auth";
import { deleteArticle, saveArticle } from "@/lib/content/repository";
import { isCategory } from "@/lib/content/categories";

async function guard() {
  if (!(await isStudioAuthed())) redirect("/studio/login");
}

function readTags(value: FormDataEntryValue | null): string[] {
  return String(value ?? "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export async function loginAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!checkStudioPassword(password)) {
    redirect("/studio/login?error=1");
  }
  await setStudioSession();
  redirect("/studio");
}

export async function logoutAction() {
  await clearStudioSession();
  redirect("/studio/login");
}

export async function saveArticleAction(formData: FormData) {
  await guard();
  const category = String(formData.get("category") ?? "");
  if (!isCategory(category)) redirect("/studio?error=category");

  const article = await saveArticle(
    {
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
      body: String(formData.get("body") ?? ""),
      category,
      tags: readTags(formData.get("tags")),
      author: String(formData.get("author") ?? "GhanaMouth Desk"),
      cover: String(formData.get("cover") ?? "") || undefined,
      draft: formData.get("draft") === "on",
      slug: String(formData.get("slug") ?? ""),
    },
    String(formData.get("currentSlug") ?? "") || undefined,
  );

  updateTag(ARTICLES_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/studio");
  revalidatePath(`/post/${article.slug}`);
  revalidatePath(`/category/${article.category}`);
  revalidatePath("/sitemap.xml");
  redirect(`/studio/${article.slug}?saved=1`);
}

export async function deleteArticleAction(formData: FormData) {
  await guard();
  const slug = String(formData.get("slug") ?? "");
  if (slug) await deleteArticle(slug);
  updateTag(ARTICLES_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/studio");
  revalidatePath("/sitemap.xml");
  redirect("/studio");
}
