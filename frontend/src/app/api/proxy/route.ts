import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const targetUrl = req.headers.get("x-target-url");
  
  if (!targetUrl) {
    return NextResponse.json({ error: "No target URL provided" }, { status: 400 });
  }

  const contentType = req.headers.get("content-type") || "";
  
  const headers: HeadersInit = {
    // IMPORTANT: Keep the API key secure on the server!
    "Authorization": "Bearer secret123",
  };

  let body: any;

  if (contentType.includes("multipart/form-data")) {
    body = await req.formData();
    // Do not set Content-Type header manually for FormData, 
    // fetch will automatically set it with the correct boundary.
  } else {
    body = await req.text();
    headers["Content-Type"] = "application/json";
  }

  try {
    const res = await fetch(targetUrl, {
      method: "POST",
      headers,
      body,
    });

    if (!res.ok) {
        const errorText = await res.text();
        return NextResponse.json({ error: errorText }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });

  } catch (error: any) {
    console.error("Proxy error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch from backend" }, { status: 500 });
  }
}
