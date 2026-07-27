import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getBulkUploadProgress } from "@/lib/import/bulk-upload-processor";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") return null;
  return session.user;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ batchId: string }> }
) {
  const user = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { batchId } = await params;
  const progress = await getBulkUploadProgress(batchId);

  if (!progress) {
    return NextResponse.json({ error: "Batch not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: progress });
}
