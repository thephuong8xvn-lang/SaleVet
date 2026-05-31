import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Khung tạm cho các module sẽ làm ở Phase sau. Giữ cho điều hướng chạy được
 * mà chưa cần code đầy đủ. Thay bằng nội dung thật khi tới giai đoạn tương ứng.
 */
export function ModulePlaceholder({
  title,
  description,
  phase,
}: {
  title: string;
  description: string;
  phase: number;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Đang phát triển</CardTitle>
          <CardDescription>
            Module này thuộc Phase {phase} trong roadmap. Khung và quyền đã sẵn
            sàng — chức năng chi tiết sẽ được bổ sung theo lộ trình.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Bạn thấy trang này vì vai trò của bạn có quyền xem module. Dữ liệu
          thật vẫn được bảo vệ bởi RLS ở database.
        </CardContent>
      </Card>
    </div>
  );
}
