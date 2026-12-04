import { NextResponse } from "next/server";
import { createHash, randomUUID } from "crypto";
import { analyzeScreenshotWithGemini } from "@/lib/gemini/analyze";
import { isGeminiConfigured } from "@/lib/gemini/client";
import { formatExistingFolderPaths } from "@/lib/folders/tree";
import { upsertFolderPath } from "@/lib/folders/upsert";
import {
  createSupabaseServerClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import { findDuplicateCapture } from "@/lib/utils/similarity";
import type { Capture, Folder } from "@/types/database";

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;

function resolveMimeType(file: File): string {
  if (file.type && file.type.startsWith("image/")) {
    if (file.type === "image/jpg") return "image/jpeg";
    return file.type;
  }
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "heic" || ext === "heif") return "image/heic";
  if (ext === "gif") return "image/gif";
  return "image/jpeg";
}

function getExtensionFromMime(mimeType: string): string {
  switch (mimeType) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/heic":
    case "image/heif":
      return "heic";
    case "image/gif":
      return "gif";
    default:
      return "jpg";
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const originalFile = formData.get("file");
    const aiResizedFile = formData.get("aiFile");
    const preUploadedStoragePath = formData.get("storagePath");
    const forceDuplicate = formData.get("force") === "true";

    const primaryFile =
      originalFile instanceof File
        ? originalFile
        : aiResizedFile instanceof File
          ? aiResizedFile
          : null;

    if (!primaryFile) {
      return NextResponse.json(
        { error: "업로드할 이미지 파일(file 또는 aiFile)이 필요합니다." },
        { status: 400 }
      );
    }

    if (primaryFile.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "파일 크기는 15MB 이하만 업로드할 수 있습니다." },
        { status: 400 }
      );
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error: "GEMINI_API_KEY가 설정되지 않았습니다.",
          code: "GEMINI_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const originalMimeType = resolveMimeType(primaryFile);
    const originalBuffer = Buffer.from(await primaryFile.arrayBuffer());
    const imageHash = createHash("sha256").update(originalBuffer).digest("hex");

    // AI 분석에는 클라이언트에서 800px/0.7 JPEG로 경량화한 aiFile 우선 사용
    const aiFileToUse =
      aiResizedFile instanceof File ? aiResizedFile : primaryFile;
    const aiMimeType = resolveMimeType(aiFileToUse);
    const aiBuffer =
      aiFileToUse === primaryFile
        ? originalBuffer
        : Buffer.from(await aiFileToUse.arrayBuffer());

    if (isServerSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        return NextResponse.json(
          { error: "로그인이 필요합니다.", code: "UNAUTHORIZED" },
          { status: 401 }
        );
      }

      // 1. 기존 폴더 & 중복 감지용 캡처 병렬 조회
      const [
        { data: existingFolders, error: foldersError },
        { data: existingCaptures },
      ] = await Promise.all([
        supabase.from("folders").select("*").eq("user_id", user.id),
        supabase
          .from("captures")
          .select("id, title, ocr_full_text, image_hash, folder_path, image_url, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(120),
      ]);

      if (foldersError) {
        return NextResponse.json(
          { error: `폴더 목록 조회 실패: ${foldersError.message}` },
          { status: 500 }
        );
      }

      const existingFolderPaths = formatExistingFolderPaths(
        (existingFolders ?? []) as Folder[]
      );

      // 2. 클라이언트가 이미 Supabase Storage에 원본을 직접 올렸다면(storagePath) 업로드 생략!
      const hasValidPreUpload =
        typeof preUploadedStoragePath === "string" &&
        preUploadedStoragePath.startsWith(`${user.id}/`);

      const ext = getExtensionFromMime(originalMimeType);
      const storagePath = hasValidPreUpload
        ? preUploadedStoragePath
        : `${user.id}/${randomUUID()}.${ext}`;

      const [analysis, uploadResult] = await Promise.all([
        analyzeScreenshotWithGemini({
          imageBuffer: aiBuffer,
          mimeType: aiMimeType,
          existingFolderPaths,
        }),
        hasValidPreUpload
          ? Promise.resolve({ error: null })
          : supabase.storage
              .from("screenshots")
              .upload(storagePath, originalBuffer, {
                contentType: originalMimeType,
                upsert: false,
              }),
      ]);

      // 3. 중복 캡처 감지 (중복 취소 시 방금 올린 임시 파일은 백그라운드 정리)
      if (!forceDuplicate && existingCaptures && existingCaptures.length > 0) {
        const duplicate = findDuplicateCapture(
          {
            title: analysis.title,
            ocr_full_text: analysis.ocr_full_text,
            image_hash: imageHash,
          },
          existingCaptures as Capture[],
          0.85
        );

        if (duplicate) {
          if (!uploadResult.error) {
            supabase.storage.from("screenshots").remove([storagePath]).catch(() => {});
          }
          return NextResponse.json(
            {
              mode: "duplicate_detected",
              duplicate: {
                existingId: duplicate.existingCapture.id,
                existingTitle: duplicate.existingCapture.title,
                similarity: duplicate.similarity,
                reason: duplicate.reason,
              },
              analysis,
              imageHash,
            },
            { status: 409 }
          );
        }
      }

      if (uploadResult.error) {
        return NextResponse.json(
          { error: `이미지 스토리지 업로드 실패: ${uploadResult.error.message}` },
          { status: 500 }
        );
      }

      // 4. Signed URL 생성 + 계층형 폴더 Upsert 병렬 실행
      const [{ data: signedUrlData }, { leafFolder, createdFolders }] =
        await Promise.all([
          supabase.storage
            .from("screenshots")
            .createSignedUrl(storagePath, 60 * 60 * 24 * 365),
          upsertFolderPath(
            supabase,
            user.id,
            analysis.folder_path,
            analysis.folder_icon
          ),
        ]);

      const imageUrl = signedUrlData?.signedUrl ?? storagePath;

      // 5. captures 테이블 저장
      const { data: capture, error: captureError } = await supabase
        .from("captures")
        .insert({
          user_id: user.id,
          folder_id: leafFolder.id,
          image_url: imageUrl,
          image_hash: imageHash,
          folder_path: analysis.folder_path,
          title: analysis.title,
          summary: analysis.summary,
          ocr_full_text: analysis.ocr_full_text,
          extracted_data: analysis.extracted_data,
          tags: analysis.tags,
          is_resolved: false,
          gallery_cleaned: false,
        })
        .select("*")
        .single();

      if (captureError) {
        return NextResponse.json(
          { error: `캡처 저장 실패: ${captureError.message}` },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          mode: "live",
          capture,
          leafFolder,
          createdFolders,
          analysis,
        },
        { status: 201 }
      );
    }

    // Supabase 미설정 로컬 모드
    const existingPathsRaw = formData.get("existingFolderPaths");
    const existingFolderPaths: string[] =
      typeof existingPathsRaw === "string" ? JSON.parse(existingPathsRaw) : [];

    const analysis = await analyzeScreenshotWithGemini({
      imageBuffer: aiBuffer,
      mimeType: aiMimeType,
      existingFolderPaths,
    });

    return NextResponse.json(
      {
        mode: "gemini-only",
        analysis,
        imageHash,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[POST /api/analyze] error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "스크린샷 분석 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
