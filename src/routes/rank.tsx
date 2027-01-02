import {createFileRoute} from '@tanstack/react-router';
import {Atlas} from '@/atlas/Atlas';
import {shareImage} from '@/lib/share-image';
export const Route=createFileRoute('/rank')({staticData:{sitemap:true},head:()=>({meta:[{title:'What comes first | VESSOUL Community Atlas'},{name:'description',content:'Choose which community decision comes first and rank it together.'},{property:'og:title',content:'What comes first | VESSOUL Community Atlas'},{property:'og:description',content:'Choose which community decision comes first and rank it together.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...shareImage]}),component:Atlas});
