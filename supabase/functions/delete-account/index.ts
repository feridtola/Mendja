// Validate the caller with Auth before using the server-only admin credential.
// No request body or caller-supplied user identifier is accepted.
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response(null, {status:405})
  const authorization = req.headers.get("Authorization") ?? ""
  if (!/^Bearer \S+$/.test(authorization)) return new Response(null, {status:401})
  const base = Deno.env.get("SUPABASE_URL") + "/auth/v1"
  const admin = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  const auth = await fetch(base + "/user", {
    headers: {apikey:Deno.env.get("SUPABASE_ANON_KEY")!, Authorization:authorization}
  })
  if (!auth.ok) return new Response(null, {status:401})
  const {id} = await auth.json()
  if (!/^[a-f0-9-]{36}$/i.test(id)) return new Response(null, {status:403})
  const result = await fetch(base + "/admin/users/" + id, {
    method:"DELETE", headers:{apikey:admin, Authorization:"Bearer " + admin}
  })
  await result.body?.cancel()
  return new Response(null, {status:result.ok ? 204 : 502})
})
