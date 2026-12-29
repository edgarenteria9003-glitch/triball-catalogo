// Motor real: todo pasa por las funciones de sql/, que revisan el permiso de quien pregunta.
export async function crearMotor({ url, llave }) {
  const sb = supabase.createClient(url, llave);
  const bien = ({ data, error }) => {
    if (!error) return data;
    const m = error.message || '';
    if (/fetch|network|load failed/i.test(m)) throw Error('Sin conexión. Revisa el internet e intenta otra vez.');
    if (/invalid login/i.test(m)) throw Error('El correo o la contraseña no coinciden');
    if (/already registered/i.test(m)) throw Error('Ese correo ya está registrado. Entra con tu contraseña.');
    if (/password/i.test(m)) throw Error('La contraseña debe tener mínimo 10 letras o números');
    if (/totp|factor|verif/i.test(m)) throw Error('Ese código no es correcto o ya cambió');
    if (/confirm/i.test(m)) throw Error('Abre el correo que te llegó para confirmar la cuenta');
    if (error.code === 'P0001' || error.code === '42501') throw Error(m);
    console.error(error); throw Error('No se pudo guardar. Intenta otra vez.');
  };
  const equipo = async body => {
    const { data, error } = await sb.functions.invoke('equipo', { body });
    if (error) { let m; try { m = (await error.context.json()).error; } catch { /* sin detalle */ } throw Error(m || 'Sin conexión. Revisa el internet e intenta otra vez.'); }
    return data;
  };
  return {
    prueba: false,
    rpc: async (f, a = {}) => bien(await sb.rpc(f, a)),
    sesion: async () => (await sb.auth.getSession()).data.session?.user ?? null,
    entrar: async (email, password) => bien(await sb.auth.signInWithPassword({ email, password })),
    // Con el código que da el dueño se crea la cuenta. No hace falta confirmar el correo.
    async registrar(correo, clave, codigo) { await equipo({ accion: 'registrar', correo, clave, codigo }); await this.entrar(correo, clave); },
    claveDe: (persona, clave, negocio) => equipo({ accion: 'clave', persona, clave, negocio }),
    salir: () => sb.auth.signOut(),
    clave: async password => bien(await sb.auth.updateUser({ password })),
    // Código de seguridad del dueño
    async falta2() { const d = bien(await sb.auth.mfa.getAuthenticatorAssuranceLevel()); return d.nextLevel === 'aal2' && d.currentLevel !== 'aal2'; },
    async factores() { return bien(await sb.auth.mfa.listFactors()).totp; },
    async activar2() {
      for (const f of (bien(await sb.auth.mfa.listFactors()).all || []).filter(f => f.status !== 'verified')) await sb.auth.mfa.unenroll({ factorId: f.id });
      const d = bien(await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Celular ' + Date.now(), issuer: 'Tienda Triball' }));
      return { id: d.id, qr: d.totp.qr_code, secreto: d.totp.secret };
    },
    async verificar2(id, code) {
      id ||= bien(await sb.auth.mfa.listFactors()).totp[0]?.id;
      bien(await sb.auth.mfa.challengeAndVerify({ factorId: id, code }));
    },
  };
}
