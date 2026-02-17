import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, VideoMetadata } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetVideoHistory() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<VideoMetadata[]>({
    queryKey: ['videoHistory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getVideoHistory();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddVideoMetadata() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, prompt }: { id: string; prompt: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addVideoMetadata(id, prompt);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videoHistory'] });
    },
  });
}

export function useClearVideoHistory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.clearVideoHistory();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videoHistory'] });
    },
  });
}
