"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Group = { id: string; name: string; slug: string; description: string | null };

const fallbackGroups: Group[] = [
  "Peitoral","Costas","Ombros","Bíceps","Tríceps","Antebraços",
  "Quadríceps","Posterior de coxa","Glúteos","Panturrilhas","Abdômen","Cardio"
].map((name, index) => ({ id: String(index), name, slug: name.toLowerCase().replaceAll(" ","-"), description: null }));

const symbols = ["✦","▤","⬡","↗","✧","◈","▰","⌁","◉","⬆","◎","➜"];

export default function Home() {
  const [groups, setGroups] = useState<Group[]>(fallbackGroups);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (supabase) {
        const { data, error } = await supabase.from("muscle_groups").select("id,name,slug,description").eq("is_active", true).order("display_order");
        if (!error && data?.length) setGroups(data);
      }
      setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => groups.filter(g => g.name.toLowerCase().includes(query.toLowerCase())), [groups, query]);

  return <main className="shell">
    <header className="topbar">
      <Link href="/" className="brand">BIBLIOTECA <span>DE EXERCÍCIOS</span></Link>
      <div className="top-actions"><span>Área do aluno</span><Link href="/login" className="btn">Entrar</Link></div>
    </header>
    <div className="content">
      <section className="hero">
        <div className="eyebrow">Conhecimento em movimento</div>
        <h1>Seu treino. Sua<br/><span style={{color:"#e50914"}}>biblioteca.</span></h1>
        <p>Encontre exercícios por grupo muscular, assista aos vídeos de execução e consulte as orientações do treinador em um só lugar.</p>
      </section>
      <div className="section-head">
        <div><h2>Grupos musculares</h2><p>Escolha uma categoria para explorar os exercícios.</p></div>
        <input className="search" placeholder="Buscar grupo muscular..." value={query} onChange={e => setQuery(e.target.value)}/>
      </div>
      {loading ? <div className="empty">Carregando biblioteca...</div> : filtered.length ? <div className="grid">
        {filtered.map((group) => <Link className="group-card" href={"/grupo/" + group.slug} key={group.id}>
          <div className="group-icon">{symbols[groups.findIndex(g => g.id === group.id) % symbols.length]}</div>
          <div><h3>{group.name}</h3><small>Explorar exercícios →</small></div>
        </Link>)}
      </div> : <div className="empty">Nenhum grupo encontrado.</div>}
    </div>
  </main>;
}