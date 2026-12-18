import { Card, CardContent } from '@/components/ui/card';

type LoadingStateProps = {
  label: string;
};

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <Card>
      <CardContent className="items-center justify-center py-10" role="status">
        <p className="text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}
