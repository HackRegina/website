import { useQuery } from '@tanstack/react-query';
import type { OrganizationResponse } from '@/fetch/organizations';
import { generateQueryKey } from '@/utils/generateQueryKey';

export const useOrganizations = ({ refetchInterval }: { refetchInterval?: number } = {}) => {
  const { data, isLoading } = useQuery<OrganizationResponse>({
    queryKey: generateQueryKey({ key: 'organizations', query: {} }),
    queryFn: async () => {
      const response = await fetch('/api/organizations');
      if (!response.ok) throw new Error(`Failed to fetch organizations: ${response.status}`);
      return await response.json();
    },
    refetchInterval,
  });

  return {
    data: data?.organizations || [],
    partners: data?.partners || [],
    sponsors: data?.sponsors || [],
    isLoading,
  };
};
