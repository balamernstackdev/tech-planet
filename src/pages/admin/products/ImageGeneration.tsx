import { useState } from 'react';
import { ArrowLeft, Wand2, Image as ImageIcon, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { productService } from '../../../services/productService';

export function ImageGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<{ successful: number; failed: number; errors: any[] } | null>(null);

  const handleBulkGenerate = async () => {
    setIsGenerating(true);
    try {
      const data = await productService.bulkGenerateImages();
      setResult(data);
    } catch (error) {
      console.error('Failed bulk generation', error);
      alert('An error occurred during bulk generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-center gap-4 sticky top-0 bg-background/95 backdrop-blur z-30 pt-4 pb-4 border-b border-border">
        <Link to="/admin/products" className="p-2 rounded-full hover:bg-secondary/20 text-muted-foreground transition-colors border border-border bg-background">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">Bulk Image Generation</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Automatically generate AI placeholder images for products missing them.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Action Card */}
        <div className="bg-background border border-border rounded-xl p-6 shadow-sm">
          <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4 text-accent">
            <Wand2 className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-foreground mb-2">Generate Missing Images</h2>
          <p className="text-muted-foreground text-sm mb-6">
            This tool will scan your entire product catalog and generate missing AI images for any product that currently has no assigned images.
          </p>
          
          <Button 
            variant="primary" 
            className="w-full h-12 text-base font-bold" 
            onClick={handleBulkGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <span className="flex items-center">
                <Wand2 className="h-5 w-5 mr-2 animate-spin" /> Generating... Please wait
              </span>
            ) : (
              <span className="flex items-center">
                <ImageIcon className="h-5 w-5 mr-2" /> Start Bulk Generation
              </span>
            )}
          </Button>
        </div>

        {/* Results Card */}
        {result && (
          <div className="bg-background border border-border rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-foreground mb-4">Generation Results</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-success/10 border border-success/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-6 w-6 text-success" />
                  <span className="font-bold text-foreground">Successfully Generated</span>
                </div>
                <span className="text-2xl font-black text-success">{result.successful}</span>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-danger/10 border border-danger/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <XCircle className="h-6 w-6 text-danger" />
                  <span className="font-bold text-foreground">Failed</span>
                </div>
                <span className="text-2xl font-black text-danger">{result.failed}</span>
              </div>
            </div>

            {result.errors.length > 0 && (
              <div className="mt-6 border border-border rounded-lg overflow-hidden">
                <div className="bg-secondary/20 px-4 py-2 border-b border-border">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Error Log</span>
                </div>
                <ul className="max-h-48 overflow-y-auto divide-y divide-border/50">
                  {result.errors.map((e, idx) => (
                    <li key={idx} className="p-3 text-sm">
                      <span className="font-semibold">{e.name}:</span> <span className="text-danger">{e.error}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
