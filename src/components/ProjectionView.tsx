import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { selectThemeQuestions } from '@/lib/game';
import { themeById, type Game, type Team } from '@/lib/types';

export function ProjectionView({code}: {code:string}) {
 const [game,setGame]=useState<Game|null>(null);
 const [teams,setTeams]=useState<Team[]>([]);
 const [error,setError]=useState('');
 const [now,setNow]=useState(Date.now());
 useEffect(()=>{
  let active=true;
  async function refresh(){
   const {data,error}=await supabase.from('games').select('*').eq('code',code.toUpperCase()).maybeSingle();
   if(!active)return;
   if(error||!data){setError(error?.message??'Partie introuvable');return;}
   setError('');setGame(data as Game);
   const result=await supabase.from('teams').select('*').eq('game_id',data.id);
   if(active && result.data)setTeams(result.data as Team[]);
  }
  void refresh();const timer=setInterval(refresh,1500);const clock=setInterval(()=>setNow(Date.now()),250);
  return ()=>{active=false;clearInterval(timer);clearInterval(clock);};
 },[code]);
 const theme=themeById(game?.current_theme_id??null);
 const question=game&&theme&&game.phase==='answer'?selectThemeQuestions(game.id,theme.id,game.tracks_per_round)[game.current_index]:null;
 const ranked=[...teams].sort((a,b)=>b.score-a.score);
 const seconds=game?.deadline?Math.max(0,Math.ceil((Date.parse(game.deadline)-now)/1000)):null;
 const joinUrl=new URL(location.pathname,location.origin);joinUrl.searchParams.set('player','');joinUrl.searchParams.set('code',code);
 return <main className="min-h-screen bg-slate-950 text-white p-8 md:p-12 flex flex-col gap-8">
 <header className="flex justify-between items-center"><div><p className="text-amber-300 tracking-widest font-bold">NOUVEL AN 2027</p><h1 className="text-4xl font-black">La grande soirée musicale</h1></div><div className="text-right"><p className="text-white/60">Code de la partie</p><p className="text-4xl font-mono text-amber-300">{code}</p></div></header>
 {error&&<p role="alert">{error}</p>}
 {!game&&!error&&<p>Connexion…</p>}
 {game&&<section className="rounded-3xl bg-gradient-to-br from-slate-800 to-indigo-950 border border-white/10 p-10 text-center">
 <p className="text-xl text-amber-300">{theme?`Manche ${theme.number} / ${game.rounds} · ${theme.title}`:'Salle d’attente'}</p>
 <h2 className="text-5xl md:text-7xl font-black my-8">{game.phase==='finished'?'🏆 '+(ranked[0]?.name??'Partie terminée'):game.phase==='results'?'Classement intermédiaire':question?question.track:game.phase==='playing'?'À vous de jouer !':'Rejoignez la partie'}</h2>
 {question&&<p className="text-3xl">{question.artist} · {question.year}</p>}
 {game.phase==='playing'&&<><p className="text-2xl">Morceau {game.current_index+1} / {game.tracks_per_round}</p>{seconds!==null&&<p className="text-6xl font-bold tabular-nums mt-4">{seconds}s</p>}<p className="mt-4 text-amber-300">{teams.filter(t=>t.buzzed_at).sort((a,b)=>a.buzzed_at!.localeCompare(b.buzzed_at!))[0]?.name??'En attente du premier buzz'}</p></>}
 {game.phase==='lobby'&&<p className="break-all text-xl">{joinUrl.toString()}</p>}
 </section>}
 <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">{ranked.map((t,i)=><div key={t.id} className="rounded-2xl bg-white/5 border border-white/10 p-6"><p className="text-xl">{i+1}. {t.avatar} {t.name}</p><p className="text-4xl font-black text-amber-300 mt-2">{t.score} pts</p></div>)}</section>
 </main>;
}
