import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AccessDenied() {
  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>Không có quyền truy cập</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Vai trò của bạn không được phép xem nội dung này. Nếu cần truy cập, liên
        hệ quản trị viên để được cấp quyền.
      </CardContent>
    </Card>
  );
}
