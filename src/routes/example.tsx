import {createFileRoute} from '@tanstack/react-router';
import {Atlas} from '@/atlas/Atlas';
import {shareImage} from '@/lib/share-image';
export const Route=createFileRoute('/example')({staticData:{sitemap:true},head:()=>({meta:[{title:'Fictional example | VESSOUL Community Atlas'},{name:'description',content:'Walk through a made-up parking disagreement: rank, find common ground, draft alternatives and ask who can live with the result.'},{property:'og:title',content:'Fictional example | VESSOUL Community Atlas'},{property:'og:description',content:'A made-up parking disagreement, from ranking to what people can live with.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...shareImage]}),component:Atlas});
