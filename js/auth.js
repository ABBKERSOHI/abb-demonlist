/* ===== LOGIN CON DISCORD (Supabase Auth) =====
   Crea el cliente `sb` y mantiene el botón LOGIN / MY PROFILE de la barra.
   Si la librería no cargó, `sb` es null y la web sigue funcionando sin login. */
const sb = (window.supabase && SUPABASE_URL)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {auth: {flowType: 'pkce', detectSessionInUrl: true, persistSession: true}})
  : null;

function setNav(user) {
  const a = document.querySelector('nav [data-r="profile"]');
  if (a) a.textContent = user ? 'MY PROFILE' : 'LOGIN';
}
if (sb) {
  sb.auth.getSession().then(({data}) => setNav(data.session?.user));
  sb.auth.onAuthStateChange((ev, session) => {
    setNav(session?.user);
    if (ev === 'SIGNED_IN' && localStorage.getItem('abb_login')) {          /* acaba de volver de Discord */
      localStorage.removeItem('abb_login');
      history.replaceState(null, '', location.pathname);
      if (location.hash !== '#/profile') location.hash = '#/profile'; else if (typeof render === 'function') render();
    } else if (ev === 'SIGNED_OUT' && typeof render === 'function' && location.hash === '#/profile') render();
  });
}
