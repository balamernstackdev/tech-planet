import { ChevronRight } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';

export function AdminBreadcrumb() {
  const location = useLocation();
  const paths = location.pathname.split('/').filter(p => p);
  
  if (paths.length <= 1) return null;

  return (
    <nav className="flex items-center text-sm font-medium text-muted-foreground">
      <Link to="/admin" className="hover:text-accent transition-colors">Admin</Link>
      {paths.slice(1).map((path, idx) => {
        const url = `/${paths.slice(0, idx + 2).join('/')}`;
        const isLast = idx === paths.length - 2;
        const formattedPath = path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, ' ');

        return (
          <div key={url} className="flex items-center">
            <ChevronRight className="h-4 w-4 mx-1 flex-shrink-0" />
            {isLast ? (
              <span className="text-foreground">{formattedPath}</span>
            ) : (
              <Link to={url} className="hover:text-accent transition-colors">
                {formattedPath}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
