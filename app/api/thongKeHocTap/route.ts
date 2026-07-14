import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/prisma/client";
import { z } from "zod";

/**
 * Schema validate dữ liệu thống kê học tập
 */
const ThongKeSchema = z.object({
  ngay: z.string().datetime(), // Ngày học (ISO string)
  soGioHoc: z.number().positive(), // Số giờ học > 0
  ghiChu: z.string().nullable().optional(), // Ghi chú (có thể null hoặc không có)
  userId: z.number().int().positive(), // ID user
});

/**
 * API GET:
 * - Lấy danh sách thống kê học tập
 * - Có phân trang (page, limit)
 * - Có filter theo userId và khoảng ngày (fromDate, toDate)
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  // Lấy params từ query
  const limit = Number(searchParams.get("limit")) || 10;
  const page = Number(searchParams.get("page")) || 1;

  // Filter động theo query
  const whereFilter: any = {
    ...(searchParams.get("userId") && {
      userId: Number(searchParams.get("userId")),
    }),
    ...(searchParams.get("fromDate") || searchParams.get("toDate")
      ? {
          ngay: {
            ...(searchParams.get("fromDate") && {
              gte: new Date(searchParams.get("fromDate")!), // >= fromDate
            }),
            ...(searchParams.get("toDate") && {
              lte: new Date(searchParams.get("toDate")!), // <= toDate
            }),
          },
        }
      : {}),
  };

  try {
    // Đếm tổng số record
    const totalRecords = await prisma.thongKeHocTap.count({
      where: whereFilter,
    });

    const totalPages = Math.ceil(totalRecords / limit);

    // Lấy dữ liệu theo phân trang
    const data = await prisma.thongKeHocTap.findMany({
      where: whereFilter,
      orderBy: { ngay: "desc" }, // mới nhất trước
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json(
      {
        data,
        extraInfo: {
          totalRecords,
          totalPages,
          page,
          limit,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

/**
 * API POST:
 * - Thêm mới 1 hoặc nhiều thống kê
 * - Validate bằng Zod
 */
export async function POST(req: NextRequest) {
  try {
    const json = await req.json();

    // Cho phép gửi 1 object hoặc array
    const data = Array.isArray(json) ? json : [json];

    // Validate từng item
    const validated = data.map((item) => {
      const parsed = ThongKeSchema.safeParse(item);
      if (!parsed.success) throw parsed.error.format();
      return parsed.data;
    });

    // Insert nhiều record
    const created = await prisma.thongKeHocTap.createMany({
      data: validated,
    });

    return NextResponse.json({ created }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 400 });
  }
}

/**
 * API DELETE:
 * - Xóa toàn bộ dữ liệu thống kê
 */
export async function DELETE() {
  try {
    await prisma.thongKeHocTap.deleteMany();

    return NextResponse.json({
      message: "Đã xóa tất cả thống kê.",
    });
  } catch (error) {
    return NextResponse.json({ error }, { status: 400 });
  }
}
