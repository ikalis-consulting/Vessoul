// Stands in for the Supabase client, so the harness can never reach a real account or database.
export const supabase = { auth: { getSession: async () => ({ data: { session: null } }) } };
