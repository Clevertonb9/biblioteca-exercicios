"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!supabase) { setError("A conexão com o Supabase ainda não foi configurada."); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) { setError("E-mail ou senha inválidos. Confira seus dados e tente novamente."); return; }
    router.push("/");
    router.refresh();
  }

  return <main className="login-wrap"><section className="login-card">
    <Link href="/" className="brand">BIBLIOTECA <span>DE EXERCÍCIOS</span></Link>
    <h1>Bem-vindo de volta</h1><p>Entre com seu e-mail e senha para acessar sua biblioteca de exercícios.</p>
    <form onSubmit={submit}>
      <div className="field"><label htmlFor="email">E-mail</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com"/></div>
      <div className="field"><label htmlFor="password">Senha</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Sua senha"/></div>
      {error && <p className="error">{error}</p>}
      <button className="btn full" disabled={busy}>{busy ? "Entrando..." : "Entrar na biblioteca"}</button>
    </form>
    <p style={{marginTop:22}}><Link href="/" style={{color:"#ff626a"}}>← Voltar para a página inicial</Link></p>
  </section></main>;
}