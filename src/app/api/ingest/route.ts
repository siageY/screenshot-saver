import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createClient } from "@supabase/supabase-js";
import {
  addMemoryIngestedCapture,
  listMemoryIngestedCaptures,
  removeMemoryIngestedCapture,
} from "@/lib/ingest/memoryStore";
import {
  createSupabaseServerClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import type { PendingCapture } from "@/types/database";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function isAuthorizedWebhook(request: Request): boolean {
  const secret = process.env.INGEST_WEBHOOK_SECRET;
  if (!secret) return true; // 시크릿 미설정 시 로컬 개발 편의상 허용

  const headerToken = request.headers.get("x-ingest-token");
  const urlToken = new URL(request.url).searchParams.get("token");
  return headerToken === secret || urlToken === secret;
}

function getServiceSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRole) return null;
  return createClient(url, serviceRole);
}

/**
 * GET /api/ingest
 * 외부 자동화(iOS 단축어 등)로 전송되어 아직 AI 정리 전인 미분류 캡처 목록을 반환합니다.
 */
export async function GET() {
  try {
    if (isServerSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data, error } = await supabase
          .from("pending_captures")
          .select("*")
          .eq("user_id", user.id)
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(30);

        if (!error && data) {
          const mapped: PendingCapture[] = data.map((row) => ({
            id: row.id,
            source: row.source === "ios_shortcut" ? "ios_shortcut" : "webhook",
            fileName: row.file_name,
            mimeType: row.mime_type,
            previewUrl: row.image_url,
            createdAt: row.created_at,
            status: "pending",
          }));
          return NextResponse.json({ items: mapped, mode: "live" });
        }
      }
    }

    return NextResponse.json({
      items: listMemoryIngestedCaptures(),
      mode: "local",
    });
  } catch (error) {
    console.error("[GET /api/ingest] error:", error);
    return NextResponse.json(
      { error: "미분류 스크린샷 목록을 불러오지 못했습니다." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/ingest
 * iOS 단축어(Shortcuts) 또는 외부 자동화에서 스크린샷을 바로 쏴주는 웹훅 엔드포인트.
 * - multipart/form-data: file, source(optional)
 * - application/json: { fileName, mimeType, imageBase64, source }
 */
export async function POST(request: Request) {
  try {
    if (!isAuthorizedWebhook(request)) {
      return NextResponse.json(
        { error: "유효하지 않은 웹훅 토큰(x-ingest-token)입니다." },
        { status: 401 }
      );
    }

    const contentType = request.headers.get("content-type") ?? "";
    let fileName = `shortcut-${Date.now()}.png`;
    let mimeType = "image/png";
    let imageBuffer: Buffer;
    let source: "ios_shortcut" | "webhook" = "ios_shortcut";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const rawSource = formData.get("source");

      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "multipart 요청에는 'file' 필드가 필요합니다." },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { error: "파일 크기는 10MB 이하만 허용됩니다." },
          { status: 400 }
        );
      }

      fileName = file.name || fileName;
      mimeType = file.type || mimeType;
      imageBuffer = Buffer.from(await file.arrayBuffer());
      if (rawSource === "webhook") source = "webhook";
    } else if (contentType.includes("application/json")) {
      const body = await request.json();
      if (!body?.imageBase64 || typeof body.imageBase64 !== "string") {
        return NextResponse.json(
          { error: "JSON 요청에는 'imageBase64' 문자열이 필요합니다." },
          { status: 400 }
        );
      }

      const cleanedBase64 = body.imageBase64.replace(/^data:[^;]+;base64,/, "");
      imageBuffer = Buffer.from(cleanedBase64, "base64");
      if (imageBuffer.byteLength > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { error: "이미지 크기는 10MB 이하만 허용됩니다." },
          { status: 400 }
        );
      }

      if (typeof body.fileName === "string" && body.fileName.trim()) {
        fileName = body.fileName.trim();
      }
      if (typeof body.mimeType === "string" && body.mimeType.trim()) {
        mimeType = body.mimeType.trim();
      }
      if (body.source === "webhook") source = "webhook";
    } else {
      return NextResponse.json(
        { error: "multipart/form-data 또는 application/json 형식으로 전송해 주세요." },
        { status: 415 }
      );
    }

    // Supabase Service Role + 기본 사용자 ID 설정 시 DB & Storage에 영구 저장
    const serviceSupabase = getServiceSupabaseClient();
    const targetUserId = process.env.INGEST_DEFAULT_USER_ID;

    if (serviceSupabase && targetUserId) {
      const ext = fileName.split(".").pop()?.toLowerCase() || "png";
      const storagePath = `${targetUserId}/pending/${randomUUID()}.${ext}`;

      const { error: uploadError } = await serviceSupabase.storage
        .from("screenshots")
        .upload(storagePath, imageBuffer, {
          contentType: mimeType,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `스토리지 업로드 실패: ${uploadError.message}` },
          { status: 500 }
        );
      }

      const { data: signed } = await serviceSupabase.storage
        .from("screenshots")
        .createSignedUrl(storagePath, 60 * 60 * 24 * 30);

      const imageUrl = signed?.signedUrl ?? storagePath;

      const { data: inserted, error: insertError } = await serviceSupabase
        .from("pending_captures")
        .insert({
          user_id: targetUserId,
          source,
          file_name: fileName,
          mime_type: mimeType,
          storage_path: storagePath,
          image_url: imageUrl,
          status: "pending",
        })
        .select("*")
        .single();

      if (insertError) {
        return NextResponse.json(
          { error: `미분류 큐 저장 실패: ${insertError.message}` },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          ok: true,
          mode: "live",
          item: {
            id: inserted.id,
            source,
            fileName: inserted.file_name,
            mimeType: inserted.mime_type,
            previewUrl: inserted.image_url,
            createdAt: inserted.created_at,
            status: "pending",
          },
        },
        { status: 201 }
      );
    }

    // 로컬/데모 환경: 서버 메모리 수신함에 저장 (data URL로 즉시 미리보기 가능)
    const dataUrl = `data:${mimeType};base64,${imageBuffer.toString("base64")}`;
    const item: PendingCapture = {
      id: `ingest-${randomUUID().slice(0, 8)}`,
      source,
      fileName,
      mimeType,
      previewUrl: dataUrl,
      createdAt: new Date().toISOString(),
      status: "pending",
    };

    addMemoryIngestedCapture(item);

    return NextResponse.json({ ok: true, mode: "local", item }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/ingest] error:", error);
    return NextResponse.json(
      { error: "스크린샷 웹훅 수신 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/ingest?id=...
 * AI 분류가 완료되었거나 사용자가 제거한 미분류 캡처를 수신함에서 정리합니다.
 */
export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id 쿼리가 필요합니다." }, { status: 400 });
  }

  if (isServerSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase
        .from("pending_captures")
        .update({ status: "processed" })
        .eq("id", id)
        .eq("user_id", user.id);
    }
  }

  removeMemoryIngestedCapture(id);
  return NextResponse.json({ ok: true });
}
