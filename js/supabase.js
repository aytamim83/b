(function () {
  // Insert only your Supabase Project URL and publishable (anon) key below.
  // Never place a Supabase service_role key in this file or any frontend file.
  const SUPABASE_URL = "https://abdawaasvllfkhqwwvzr.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY ="sb_publishable_ASwGz37DA6Ia6opUmGGUaw_AEwqNwTw";

  const configured =
    SUPABASE_URL.indexOf("YOUR_") !== 0 &&
    SUPABASE_PUBLISHABLE_KEY.indexOf("YOUR_") !== 0 &&
    /^https:\/\/.+/.test(SUPABASE_URL);

  let client = null;
  if (
    configured &&
    window.supabase &&
    typeof window.supabase.createClient === "function"
  ) {
    client = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );
  }

  window.BugNexSupabase = {
    configured: configured,
    client: client,
    baseUrl: (function () {
      const path = window.location.pathname;
      const marker = "/bugnex/";
      const projectIndex = path.toLowerCase().indexOf(marker);
      const projectRoot =
        projectIndex >= 0 ? path.slice(0, projectIndex + marker.length) : "/";
      return window.location.origin + projectRoot;
    })(),
  };
})();
