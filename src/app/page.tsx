"use client";
import dynamic from "next/dynamic";
const Dashboard=dynamic(()=>import("@/components/Dashboard"),{ssr:false,loading:()=> <div className="loading">SKYAUDIT <span>INITIALIZING FIELD MODEL…</span></div>});
export default function Home(){return <Dashboard/>;}
