import {createFileRoute} from '@tanstack/react-router';
import {Atlas} from '@/atlas/Atlas';
import {shareImage} from '@/lib/share-image';
export const Route=createFileRoute('/')({staticData:{sitemap:true},
 head:()=>({meta:[{title:'VESSOUL Community Atlas'},{name:'description',content:'Vessoul helps a group choose when people want different things. Rank the options alone, hear what others need, then say whether you can live with the result.'},{property:'og:title',content:'VESSOUL Community Atlas'},{property:'og:description',content:'Rank independently. Deliberate collectively. Decide together. Try a made-up example.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...shareImage]}),
 component:Atlas,
});
