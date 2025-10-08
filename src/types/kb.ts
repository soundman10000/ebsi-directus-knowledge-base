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
