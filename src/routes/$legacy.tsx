import {createFileRoute,redirect,notFound} from '@tanstack/react-router';
export const Route=createFileRoute('/$legacy')({staticData:{sitemap:false},beforeLoad:({params})=>{if(params.legacy==='index')throw redirect({to:'/'});throw notFound()}});
