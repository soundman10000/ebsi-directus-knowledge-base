export interface KbPageRaw {
  __typename: 'kb_page';
  id: string;
  code: string;
}

export interface KbMenuRaw {
  __typename: 'kb_menu';
  id: string;
  code: string;
  sort: number | null;
  label: string | null;
  page: KbPageRaw | null;
  menu: KbMenuRaw[];
}

export interface MenuQueryDataRaw {
  kb_menu: KbMenuRaw[];
}

export interface KBPage {
  id: string;
  code: string;
}

export interface KBMenuItem {
  id: string;
  code: string;
  sort: number;
  label: string;
  page?: KBPage;
  children: KBMenuItem[];
}

export interface KbUserRaw {
  __typename?: 'directus_users';
  first_name: string | null;
  last_name: string | null;
}

export interface KbPageTitleRaw {
  __typename: 'kb_block_title';
  id: string;
  variant?: string | null;
  content?: string | null;
  code?: string | null;
}

export interface KbComponentContainerRefRaw {
  __typename: 'kb_container';
  id: string;
}

export interface KbPageComponentRaw {
  __typename?: string;
  kb_container_id: KbComponentContainerRefRaw | null;
}

export interface KbPageByIdRaw {
  __typename?: 'kb_page';
  code: string;
  title: { __typename: string; id: string; variant?: string | null; content?: string | null; code?: string | null } | null;
  date_created: string | null;
  user_created: KbUserRaw | null;
  date_updated: string | null;
  user_updated: KbUserRaw | null;
  components: KbPageComponentRaw[] | null;
}

export interface KbPageByIdQueryData {
  kb_page_by_id: KbPageByIdRaw | null;
}

export interface KbPageByIdVars {
  id: string;
}

export interface KbBlockTitleRaw {
  __typename: 'kb_block_title';
  id: string;
  variant?: string | null;
  content?: string | null;
  code?: string | null;
}

export interface KbContainerBlockLinkRaw {
  __typename?: string;
  block_id?: { __typename: string; id: string } | null;
}

export interface KbContainerRaw {
  __typename: 'kb_container';
  id: string;
  blocks?: KbContainerBlockLinkRaw[] | null;
}

export interface KbBlockTitleQueryData {
  kb_block_title_by_id: KbBlockTitleRaw | null;
}
export interface KbBlockTitleVars {
  id: string;
}

export interface KbContainerQueryData {
  kb_container_by_id: KbContainerRaw | null;
}
export interface KbContainerVars {
  id: string;
}

export interface KbBlockMarkdownRaw {
  __typename: 'kb_block_markdown';
  id: string;
  content?: string | null;
}

export interface BlockImageQueryData {
  kb_block_image_by_id: {
    id: string;
    code?: string | null;
    content?: { id: string } | null;
    date_created?: string | null;
    date_updated?: string | null;
  } | null;
}


export interface AudienceItem {
  metadata?: { code?: string | null } | null;
  name?: string | null;
}

export interface AudienceQueryData {
  audience: AudienceItem[] | null;
}