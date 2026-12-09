"use server";
import { requireSession } from "@/lib/session";

// Every action must call requireSession() first: proxy.ts lets server action requests through. Logic lives in data.ts
import * as data from "@/lib/data";

export async function addAccomplishment(
  ...args: Parameters<typeof data.addAccomplishment>
) {
  await requireSession();
  return data.addAccomplishment(...args);
}

export async function getCategories(
  ...args: Parameters<typeof data.getCategories>
) {
  await requireSession();
  return data.getCategories(...args);
}

export async function getExistingTags(
  ...args: Parameters<typeof data.getExistingTags>
) {
  await requireSession();
  return data.getExistingTags(...args);
}

export async function getTagsWithAccomplishmentCount(
  ...args: Parameters<typeof data.getTagsWithAccomplishmentCount>
) {
  await requireSession();
  return data.getTagsWithAccomplishmentCount(...args);
}

export async function getAccomplishment(
  ...args: Parameters<typeof data.getAccomplishment>
) {
  await requireSession();
  return data.getAccomplishment(...args);
}

export async function updateAccomplishment(
  ...args: Parameters<typeof data.updateAccomplishment>
) {
  await requireSession();
  return data.updateAccomplishment(...args);
}

export async function deleteAccomplishment(
  ...args: Parameters<typeof data.deleteAccomplishment>
) {
  await requireSession();
  return data.deleteAccomplishment(...args);
}

export async function getAccomplishmentsByTag(
  ...args: Parameters<typeof data.getAccomplishmentsByTag>
) {
  await requireSession();
  return data.getAccomplishmentsByTag(...args);
}

export async function getAccomplishmentStats(
  ...args: Parameters<typeof data.getAccomplishmentStats>
) {
  await requireSession();
  return data.getAccomplishmentStats(...args);
}

export async function generateDescription(
  ...args: Parameters<typeof data.generateDescription>
) {
  await requireSession();
  return data.generateDescription(...args);
}

export async function getCategoriesWithAccomplishmentCount(
  ...args: Parameters<typeof data.getCategoriesWithAccomplishmentCount>
) {
  await requireSession();
  return data.getCategoriesWithAccomplishmentCount(...args);
}

export async function updateCategory(
  ...args: Parameters<typeof data.updateCategory>
) {
  await requireSession();
  return data.updateCategory(...args);
}

export async function deleteCategory(
  ...args: Parameters<typeof data.deleteCategory>
) {
  await requireSession();
  return data.deleteCategory(...args);
}

export async function mergeCategory(
  ...args: Parameters<typeof data.mergeCategory>
) {
  await requireSession();
  return data.mergeCategory(...args);
}

export async function updateTag(...args: Parameters<typeof data.updateTag>) {
  await requireSession();
  return data.updateTag(...args);
}

export async function deleteTag(...args: Parameters<typeof data.deleteTag>) {
  await requireSession();
  return data.deleteTag(...args);
}

export async function mergeTag(...args: Parameters<typeof data.mergeTag>) {
  await requireSession();
  return data.mergeTag(...args);
}

export async function deleteTags(...args: Parameters<typeof data.deleteTags>) {
  await requireSession();
  return data.deleteTags(...args);
}

export async function mergeTags(...args: Parameters<typeof data.mergeTags>) {
  await requireSession();
  return data.mergeTags(...args);
}
