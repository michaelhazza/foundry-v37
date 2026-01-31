import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { api } from '../../lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

interface Dataset {
  id: string;
  name: string;
  format: string;
  status: string;
  recordCount: number;
  createdAt: string;
}

export function DatasetsListPage() {
  const { data: datasets, isLoading } = useQuery<Dataset[]>({
    queryKey: ['datasets'],
    queryFn: () => api.get<Dataset[]>('/datasets'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Datasets</h1>
        <p className="text-muted-foreground">Browse generated datasets</p>
      </div>

      {isLoading ? (
        <div className="text-muted-foreground">Loading datasets...</div>
      ) : !datasets?.length ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-muted-foreground">
              No datasets yet. Datasets are generated from project sources.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {datasets.map((dataset) => (
            <Card key={dataset.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <Link href={`/datasets/${dataset.id}`}>
                    <CardTitle className="text-lg hover:underline cursor-pointer">
                      {dataset.name}
                    </CardTitle>
                  </Link>
                  <div className="flex gap-1">
                    <Badge variant="outline">{dataset.format}</Badge>
                    <Badge variant={dataset.status === 'ready' ? 'default' : 'secondary'}>
                      {dataset.status}
                    </Badge>
                  </div>
                </div>
                <CardDescription>
                  {dataset.recordCount ?? 0} records
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Created {new Date(dataset.createdAt).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
