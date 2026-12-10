
import { createClient } from "@/lib/supabase/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function request(
  path: string,
  method: string = "GET"
) {
  const supabase = createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("Please sign in again.");
  }

  const response = await fetch(
    `${API_URL}${path}`,
    {
      method,
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    }
  );

  if (!response.ok) {
    const data = await response.json().catch(() => null);

    throw new Error(
      typeof data?.detail === "string"
        ? data.detail
        : "Watchlist request failed."
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function getWatchlist(): Promise<number[]> {
  const data = await request("/api/watchlist");

  return data.product_ids;
}

export async function saveProduct(productId: number) {
  return request(
    `/api/watchlist/${productId}`,
    "PUT"
  );
}

export async function removeProduct(productId: number) {
  return request(
    `/api/watchlist/${productId}`,
    "DELETE"
  );
}
