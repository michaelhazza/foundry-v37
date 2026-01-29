import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { api } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

interface Source {
  id: string;
  name: string;
  type: string;
  status: string;
  createdAt: string;
}

interface ProjectDetail {
  id: string;
  name: string;
  description: string;
  sourceCount: number;
  datasetCount: number;
  createdAt: string;
}

export function ProjectDetailPage({ projectId }: { projectId: string }) {
  const { data: project, isLoading: projectLoading } = useQuery<ProjectDetail>({
    queryKey: ['projects', projectId],
    queryFn: () => api.get<ProjectDetail>(`/projects/${projectId}`),
  });

  const { data: sources, isLoading: sourcesLoading } = useQuery<Source[]>({
    queryKey: ['projects', projectId, 'sources'],
    queryFn: () => api.get<Source[]>(`/projects/${projectId}/sources`),
  });

  if (projectLoading) {
    return <div className="text-muted-foreground">Loading project...</div>;
  }

  if (!project) {
    return <div className="text-destructive">Project not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/projects" className="text-sm text-muted-foreground hover:underline">
              Projects
            </Link>
            <span className="text-sm text-muted-foreground">/</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
          {project.description && (
            <p className="text-muted-foreground mt-1">{project.description}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{project.sourceCount ?? 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Datasets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{project.datasetCount ?? 0}</div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Sources</h2>
        {sourcesLoading ? (
          <div className="text-muted-foreground">Loading sources...</div>
        ) : !sources?.length ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">No sources added to this project yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {sources.map((source) => (
              <Card key={source.id}>
                <CardHeader className="py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">{source.name}</CardTitle>
                      <CardDescription className="text-xs mt-1">
                        {new Date(source.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{source.type}</Badge>
                      <Badge variant={source.status === 'ready' ? 'default' : 'secondary'}>
                        {source.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
