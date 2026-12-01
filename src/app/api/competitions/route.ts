import { authFetch } from "@/lib/authFetch";
import { BACKEND_URL } from "@/lib/constants";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
    const body = await request.json();

    const res = await authFetch(`${BACKEND_URL}/competition`, {
        method: "POST",
        body: JSON.stringify(body)
    });

    const data = await res.json();
    return Response.json(data, { status: res.status });
}
