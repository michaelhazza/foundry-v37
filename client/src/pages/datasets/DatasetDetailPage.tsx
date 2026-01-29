import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { api } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

interface DatasetDetail {
  id: string;
  name: string;
  description: string;
  format: string;
  status: string;
  recordCount: number;
  projectId: string;
  projectName: string;
  createdAt: string;
  updatedAt: string;
}

export function DatasetDetailPage({ datasetId }: { datasetId: string }) {
  const { data: dataset, isLoading } = useQuery<DatasetDetail>({
    queryKey: ['datasets', datasetId],
    queryFn: () => api.get<DatasetDetail>(`/datasets/${datasetId}`),
  });

  if (isLoading) {
    return <div className="text-muted-foreground">Loading dataset...</div>;
  }

  if (!dataset) {
    return <div className="text-destructive">Dataset not found</div>;
  }

  const handleDownload = () => {
    const token = localStorage.getItem('accessToken');
    const url = `/api/datasets/${datasetId}/download`;
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', '');
    if (token) {
      // For authenticated downloads, open in new tab (server should handle token via cookie or query)
      window.open(url, '_blank');
    } else {
      a.click();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/datasets" className="text-sm text-muted-foreground hover:underline">
              Datasets
            </Link>
            <span className="text-sm text-muted-foreground">/</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{dataset.name}</h1>
          {dataset.description && (
            <p className="text-muted-foreground mt-1">{dataset.description}</p>
          )}
        </div>
        <Button onClick={handleDownload} disabled={dataset.status !== 'ready'}>
          Download
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Format</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="text-base">{dataset.format}</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={dataset.status === 'ready' ? 'default' : 'secondary'} className="text-base">
              {dataset.status}
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dataset.recordCount ?? 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {dataset.projectName && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Project</span>
              <Link href={`/projects/${dataset.projectId}`} className="text-primary hover:underline">
                {dataset.projectName}
              </Link>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created</span>
            <span>{new Date(dataset.createdAt).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Updated</span>
            <span>{new Date(dataset.updatedAt).toLocaleString()}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
