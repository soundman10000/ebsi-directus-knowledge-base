import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  from,
  NormalizedCacheObject,
  gql,
  ApolloQueryResult,
  FetchResult,
  DocumentNode,
  OperationVariables,
  QueryOptions,
  MutationOptions
} from '@apollo/client/core';
import { setContext } from '@apollo/client/link/context';
import type { App } from 'vue';

let client: ApolloClient<NormalizedCacheObject> | null = null;
let apolloBaseUrl = 'http://localhost:8055';
let authToken: string | null = null;
const extraHeaders: Record<string, string> = {};

export const setAuthToken = (token: string | null): void => {
  authToken = token;
};

export const setHeader = (key: string, value: string): void => {
  extraHeaders[key] = value;
};

export const removeHeader = (key: string): void => {
  delete extraHeaders[key];
};

export const resetHeaders = (): void => {
  authToken = null;
  for (const k of Object.keys(extraHeaders)) delete extraHeaders[k];
};

const authLink = setContext((_, prev) => {
  const headers: Record<string, string> = {
    ...(prev.headers as Record<string, string> || {}),
    ...extraHeaders
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return { headers };
});

const normalizeBaseUrl = (url: string): string => {
  if (!url) return '';
  if (url === '/') return '';
  return url.replace(/\/+$/, '');
};

const buildGraphqlUri = (base: string): string => {
  if (!base) return '/graphql';
  return /^https?:\/\//i.test(base) ? `${base}/graphql` : `${base}/graphql`;
};

const createClient = (): ApolloClient<NormalizedCacheObject> => {
  const httpLink = new HttpLink({ uri: buildGraphqlUri(apolloBaseUrl) });
  return new ApolloClient({
    link: from([authLink, httpLink]),
    cache: new InMemoryCache(),
    devtools: { enabled: import.meta.env.DEV }
  });
};

export const initApollo = (baseUrl: string): ApolloClient<NormalizedCacheObject> => {
  const normalized = normalizeBaseUrl(baseUrl);
  if (normalized !== apolloBaseUrl) {
    apolloBaseUrl = normalized;
    client = null;
  }
  return getApolloClient();
};

export const getApolloClient = (): ApolloClient<NormalizedCacheObject> =>
  client ?? (client = createClient());

export const getApolloBaseUrl = (): string => apolloBaseUrl;

export const APOLLO_CLIENT_KEY = Symbol('APOLLO_CLIENT');
export const APOLLO_BASE_URL_KEY = Symbol('APOLLO_BASE_URL');

export interface ApolloProvideOptions {
  baseUrl?: string;
  token?: string | null;
}

export const provideApollo = (app: App, arg?: string | ApolloProvideOptions): void => {
  let baseUrl = apolloBaseUrl;
  let token: string | null | undefined;

  if (typeof arg === 'string') {
    baseUrl = arg;
  } else if (arg) {
    baseUrl = arg.baseUrl ?? baseUrl;
    token = arg.token;
  }

  initApollo(baseUrl);
  if (token !== undefined) setAuthToken(token);

  app.provide(APOLLO_CLIENT_KEY, getApolloClient());
  app.provide(APOLLO_BASE_URL_KEY, getApolloBaseUrl());
};

const buildQuery = <TData = any, TVars extends OperationVariables = OperationVariables>(
  query: DocumentNode,
  variables?: TVars
): QueryOptions<TVars, TData> => ({
  query,
  variables,
  fetchPolicy: 'network-only',
});

const buildMutation = <TData = any, TVars extends OperationVariables = OperationVariables>(
  mutation: DocumentNode,
  variables?: TVars
): MutationOptions<TData, TVars> => ({
  mutation,
  variables,
});

function exec<TData, TVars extends OperationVariables>(fn: 'query', doc: DocumentNode, variables?: TVars): Promise<ApolloQueryResult<TData>>;
function exec<TData, TVars extends OperationVariables>(fn: 'mutate', doc: DocumentNode, variables?: TVars): Promise<FetchResult<TData>>;
function exec<TData, TVars extends OperationVariables>(fn: 'query' | 'mutate', doc: DocumentNode, variables?: TVars) {
  const apollo = getApolloClient();
  return fn === 'query'
    ? apollo.query<TData, TVars>(buildQuery<TData, TVars>(doc, variables))
    : apollo.mutate<TData, TVars>(buildMutation<TData, TVars>(doc, variables));
}

export const runQuery = <TData = any, TVars extends OperationVariables = OperationVariables>(
  query: DocumentNode,
  variables?: TVars
): Promise<ApolloQueryResult<TData>> => exec<TData, TVars>('query', query, variables);

export const runMutation = <TData = any, TVars extends OperationVariables = OperationVariables>(
  mutation: DocumentNode,
  variables?: TVars
): Promise<FetchResult<TData>> => exec<TData, TVars>('mutate', mutation, variables);

export const getAssetUrl = (assetId: string): string => {
  const base = normalizeBaseUrl(apolloBaseUrl);
  return `${base}/assets/${assetId}`;
};

export const fetchAssetBlob = async (assetId: string, signal?: AbortSignal): Promise<Blob> => {
  const res = await fetch(getAssetUrl(assetId), {
    headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    signal
  });
  if (!res.ok) throw new Error(`Asset fetch failed (${res.status})`);
  return res.blob();
};

export { gql };
