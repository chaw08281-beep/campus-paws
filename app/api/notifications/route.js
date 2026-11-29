import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { requirePermission } from "@/lib/auth";

export async function GET(request) {
  const { user, error } = await requirePermission(request, "news:read");
  if (error) return error;

  const [rows] = await pool.query(
    `SELECT c.id, c.news_id, c.author_name, c.author_role, c.comment_text, c.created_at, n.title AS post_title
     FROM comments c
     INNER JOIN news n ON n.id = c.news_id
     WHERE (c.user_id IS NULL OR c.user_id <> ?)
       AND c.created_at > (NOW() - INTERVAL 1 DAY)
     ORDER BY c.id DESC
     LIMIT 20`,
    [user.id]
  );

  return NextResponse.json(rows);
}
