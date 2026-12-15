import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <p className="text-sm font-medium text-muted-foreground">Error 404</p>
      <h1 className="text-2xl font-semibold tracking-tight">Esta página no existe</h1>
      <Link to="/" className={buttonVariants({ variant: 'outline' })}>
        Volver al resumen
      </Link>
    </div>
  );
}
