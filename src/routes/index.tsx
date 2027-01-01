import {createFileRoute} from '@tanstack/react-router';
import {Atlas} from '@/atlas/Atlas';
import {shareImage} from '@/lib/share-image';
export const Route=createFileRoute('/')({staticData:{sitemap:true},
 head:()=>({meta:[{title:'VESSOUL Community Atlas'},{name:'description',content:'Explore a real community decision, rank three possibilities, and discover what everyone might be willing to live with.'},{property:'og:title',content:'VESSOUL Community Atlas'},{property:'og:description',content:'Rank independently. Deliberate collectively. Decide together. Try a 3-minute experiment.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...shareImage]}),
 component:Atlas,
});
