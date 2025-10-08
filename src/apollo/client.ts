import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  from,
  NormalizedCacheObject,
  gql,
  ApolloQueryResult,
  DocumentNode,
  OperationVariables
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

const createClient = (): ApolloClient<NormalizedCacheObject> => {
  const httpLink = new HttpLink({
    uri: `${apolloBaseUrl}/graphql`,
  });
  return new ApolloClient({
    link: from([authLink, httpLink]),
    cache: new InMemoryCache(),
    connectToDevTools: import.meta.env.DEV
  });
};

export const initApollo = (baseUrl: string): ApolloClient<NormalizedCacheObject> => {
  const normalized = baseUrl.replace(/\/+$/, '');
  if (normalized !== apolloBaseUrl) {
    apolloBaseUrl = normalized;
    client = null;
  }
  if (!client) {
    client = createClient();
  }
  return client;
};

export const getApolloClient = (): ApolloClient<NormalizedCacheObject> => {
  if (!client) client = createClient();
  return client;
};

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
    if (arg.baseUrl) baseUrl = arg.baseUrl;
    token = arg.token;
  }

  const c = initApollo(baseUrl);
  if (token !== undefined) setAuthToken(token);
  app.provide(APOLLO_CLIENT_KEY, c);
  app.provide(APOLLO_BASE_URL_KEY, getApolloBaseUrl());
};

export const runQuery = async <
  TData = any,
  TVars extends OperationVariables = OperationVariables
>(
  query: DocumentNode,
  variables?: TVars
): Promise<ApolloQueryResult<TData>> => {
  return getApolloClient().query<TData, TVars>({
    query,
    variables,
    fetchPolicy: 'network-only'
  });
};

export const runMutation = async <
  TData = any,
  TVars extends OperationVariables = OperationVariables
>(
  mutation: DocumentNode,
  variables?: TVars
) => {
  return getApolloClient().mutate<TData, TVars>({
    mutation,
    variables
  });
};

// Example:
// const SAMPLE_QUERY = gql`query Ping { ping }`;
// runQuery(SAMPLE_QUERY).then(res => console.log(res.data));
export { gql };
