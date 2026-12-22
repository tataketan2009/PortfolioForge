import { redirect } from "next/navigation";

export default async function AccountPage({ searchParams }) {
  const params = await searchParams;
  redirect(params?.notice === "confirmation" ? "/?confirmation=failed" : "/");
}
