import {createFileRoute} from '@tanstack/react-router';
import {Atlas} from '@/atlas/Atlas';
import {shareImage} from '@/lib/share-image';
export const Route=createFileRoute('/')({staticData:{sitemap:true},
 head:()=>({meta:[{title:'VESSOUL Community Atlas'},{name:'description',content:'Open a book, explore a county map, and rank community decisions together.'},{property:'og:title',content:'VESSOUL Community Atlas'},{property:'og:description',content:'Explore community decisions and find what your group can live with.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...shareImage]}),
 component:Atlas,
});
