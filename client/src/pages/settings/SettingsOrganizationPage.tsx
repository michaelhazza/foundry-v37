import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/card';

interface Organization {
  id: string;
  name: string;
}

export function SettingsOrganizationPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);

  const { data: org, isLoading } = useQuery<Organization>({
    queryKey: ['organization'],
    queryFn: () => api.get<Organization>('/organizations/current'),
  });

  useEffect(() => {
    if (org) setName(org.name);
  }, [org]);

  const mutation = useMutation({
    mutationFn: (data: { name: string }) =>
      api.patch('/organizations/current', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ name });
  };

  if (isLoading) {
    return <div className="text-muted-foreground">Loading organization...</div>;
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Organization Settings</h1>
        <p className="text-muted-foreground">Manage your organization</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Organization Details</CardTitle>
            <CardDescription>Update your organization information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {mutation.error && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                {mutation.error.message}
              </div>
            )}
            {saved && (
              <div className="p-3 text-sm text-green-700 bg-green-50 rounded-md">
                Organization updated successfully.
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="orgName" className="text-sm font-medium">Organization Name</label>
              <Input
                id="orgName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
