import {createFileRoute} from '@tanstack/react-router';
import {Atlas} from '@/atlas/Atlas';
import {shareImage} from '@/lib/share-image';
export const Route=createFileRoute('/decision-room')({staticData:{sitemap:true},head:()=>({meta:[{title:'Decision room | VESSOUL Community Atlas'},{name:'description',content:'Compare options and see what your group can live with.'},{property:'og:title',content:'Decision room | VESSOUL Community Atlas'},{property:'og:description',content:'Compare options and see what your group can live with.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...shareImage]}),component:Atlas});
