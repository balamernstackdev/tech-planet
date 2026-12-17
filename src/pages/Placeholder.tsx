import { Container } from "../components/layout/Container";
import { useLocation } from "react-router-dom";

export function Placeholder() {
  const location = useLocation();

  return (
    <Container className="py-24 text-center">
      <div className="bg-secondary/30 rounded-2xl p-12 max-w-2xl mx-auto border border-border">
        <h1 className="text-3xl font-bold mb-4">Coming Soon</h1>
        <p className="text-muted text-lg">
          The page for <span className="font-semibold text-foreground">{location.pathname}</span> is currently under construction.
        </p>
        <p className="text-sm text-muted mt-4">
          This is a placeholder page for routes that haven't been implemented yet.
        </p>
      </div>
    </Container>
  );
}
