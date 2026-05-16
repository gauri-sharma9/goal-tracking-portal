import { NextResponse } from "next/server";
import type { ApiResponse } from "@/types";

export function ok<T>(data: T, message = "Success", status = 200): NextResponse {
  return NextResponse.json({ success: true, data, message } satisfies ApiResponse<T>, { status });
}

export function created<T>(data: T, message = "Created"): NextResponse {
  return ok(data, message, 201);
}

export function badRequest(message: string, errors?: { field?: string; message: string }[]): NextResponse {
  return NextResponse.json({ success: false, message, errors } satisfies ApiResponse<null>, { status: 400 });
}

export function unauthorized(message = "Authentication required"): NextResponse {
  return NextResponse.json({ success: false, message } satisfies ApiResponse<null>, { status: 401 });
}

export function forbidden(message = "Access denied"): NextResponse {
  return NextResponse.json({ success: false, message } satisfies ApiResponse<null>, { status: 403 });
}

export function notFound(message = "Not found"): NextResponse {
  return NextResponse.json({ success: false, message } satisfies ApiResponse<null>, { status: 404 });
}

export function serverError(message = "Internal server error"): NextResponse {
  return NextResponse.json({ success: false, message } satisfies ApiResponse<null>, { status: 500 });
}