import { NextResponse } from "next/server";
import { DomainError, GENERIC_SYSTEM_ERROR_MESSAGE } from "@/lib/errors";

export interface ApiSuccessBody<T> {
  ok: true;
  data: T;
}

export interface ApiErrorBody {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

export function okJson<T>(data: T, status = 200): NextResponse<ApiSuccessBody<T>> {
  return NextResponse.json({ ok: true, data }, { status });
}

export function toHttpErrorResponse(error: unknown): NextResponse<ApiErrorBody> {
  if (error instanceof DomainError) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: error.code,
          message: error.userMessage,
        },
      },
      { status: error.statusCode }
    );
  }

  console.error("[HTTP_ERROR]", error);
  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: GENERIC_SYSTEM_ERROR_MESSAGE,
      },
    },
    { status: 500 }
  );
}
