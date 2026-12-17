interface ProductDescriptionProps {
  shortDescription: string;
  description: string;
}

export function ProductDescription({ shortDescription, description }: ProductDescriptionProps) {
  return (
    <div className="prose prose-sm md:prose-base max-w-4xl text-foreground">
      <h3 className="text-xl font-bold mb-4">{shortDescription}</h3>
      <p className="leading-relaxed text-muted-foreground whitespace-pre-line">
        {description}
      </p>
    </div>
  );
}
