import { Card, CardContent } from '@/components/ui/card';

type EmptyStateProps = {
  message: string;
};

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <Card className="border border-dashed ring-0">
      <CardContent className="items-center justify-center py-12 text-center">
        <p className="text-sm text-muted-foreground">{message}</p>
      </CardContent>
    </Card>
  );
}
