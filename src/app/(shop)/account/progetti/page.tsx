import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ShopProjects } from "@/components/shop/ShopProjects";

export const metadata = { title: "I tuoi progetti · Evolve Shop" };

export default async function ProjectsPage() {
  if (!(await cookies()).get("__Host-storefront_session")?.value) redirect("/account/login?next=%2Faccount%2Fprogetti");
  return <ShopProjects />;
}
