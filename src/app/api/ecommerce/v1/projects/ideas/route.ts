import { handleCommerce } from "@/server/storefront-commerce";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) { return handleCommerce(request, "ideas"); }
export async function POST(request: Request) { return handleCommerce(request, "saveIdea"); }
