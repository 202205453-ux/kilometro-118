export type ReaderIdentity = { id: string; displayName: string | null };

export type ReaderAccountState =
  | { account: null }
  | { account: ReaderIdentity; slugs: string[] | null };
