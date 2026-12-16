"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Exercise = {
  id: string;
  name: string;
  description: string | null;
  execution_tips: string | null;
  media_type: "youtube" | "upload";
  video_url: string | null;
  storage_path: string | null;
};

function youtubeEmbed(url: string) {
  try {
    const parsed = new URL(url);
    const id = parsed.hostname.includes("youtu.be")
      ? parsed.pathname.slice(1)
      : parsed.searchParams.get("v") || parsed.pathname.split("/").filter(Boolean).pop();
    return id ? "https://www.youtube-nocookie.com/embed/" + id : "";
  } catch { return ""; }
}

export default function GroupPage() {
  const params = useParams<{ slug: string }>();
  const [name, setName] = useState("Grupo muscular");
  const [items, setItems] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      if (!supabase) { setMessage("A conexão com o Supabase ainda precisa ser configurada."); setLoading(false); return; }
      const { data: group } = await supabase.from("muscle_groups").select("id,name").eq("slug", params.slug).single();
      if (!group) { setMessage("Grupo muscular não encontrado."); setLoading(false); return; }
      setName(group.name);
      const { data, error } = await supabase.from("exercises")
        .select("id,name,description,execution_tips,media_type,video_url,storage_path")
        .eq("muscle_group_id", group.id).eq("is_active", true).order("display_order");
      if (error) setMessage("Não foi possível carregar os exercícios.");
      else setItems((data || []) as Exercise[]);
      setLoading(false);
    }
    if (params.slug) load();
  }, [params.slug]);

  return <main className="shell">
    <header className="topbar"><Link href="/" className="brand">BIBLIOTECA <span>DE EXERCÍCIOS</span></Link><div className="top-actions"><Link href="/login" className="btn">Entrar</Link></div></header>
    <div className="content">
      <Link href="/" style={{color:"#ff626a",fontSize:14}}>← Todos os grupos</Link>
      <div className="section-head" style={{marginTop:28}}><div><div className="eyebrow">Biblioteca de exercícios</div><h2 style={{fontSize:32,marginTop:8}}>{name}</h2><p>Vídeos e orientações para execução dos movimentos.</p></div></div>
      {loading ? <div className="empty">Carregando exercícios...</div> : message ? <div className="empty">{message}</div> : items.length === 0 ? <div className="empty">Ainda não há exercícios cadastrados neste grupo.</div> :
        <div className="grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))"}}>
          {items.map(ex => <article key={ex.id} className="group-card" style={{justifyContent:"start",gap:14}}>
            {ex.media_type === "youtube" && ex.video_url && youtubeEmbed(ex.video_url) ?
              <div style={{position:"relative",width:"100%",aspectRatio:"16/9"}}><iframe src={youtubeEmbed(ex.video_url)} title={ex.name} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{position:"absolute",inset:0,width:"100%",height:"100%",border:0,borderRadius:8}}/></div>
              : <div style={{aspectRatio:"16/9",display:"grid",placeItems:"center",background:"#090909",borderRadius:8,color:"#888"}}>Vídeo enviado pelo treinador</div>}
            <div><h3 style={{margin:"2px 0 8px"}}>{ex.name}</h3>{ex.description && <p style={{color:"#aaa",fontSize:13,lineHeight:1.6}}>{ex.description}</p>}{ex.execution_tips && <p style={{color:"#ff777e",fontSize:13,lineHeight:1.6}}>Dica: {ex.execution_tips}</p>}</div>
          </article>)}
        </div>}
    </div>
  </main>;
}