import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSupabaseServerClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

const createFolderSchema = z.object({
  parent_id: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(1).max(60),
  depth: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  icon: z.string().trim().min(1).default("📁"),
});

export async function GET() {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json({ folders: [], mode: "demo" });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("folders")
    .select("*")
    .eq("user_id", user.id)
    .order("depth", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ folders: data ?? [], mode: "live" });
}

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase가 설정되지 않았습니다." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createFolderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "유효하지 않은 폴더 생성 요청입니다.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("folders")
    .insert({
      user_id: user.id,
      parent_id: parsed.data.parent_id ?? null,
      name: parsed.data.name,
      depth: parsed.data.depth,
      icon: parsed.data.icon,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ folder: data }, { status: 201 });
}
