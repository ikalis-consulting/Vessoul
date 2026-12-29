import {createFileRoute} from '@tanstack/react-router';
import {Atlas} from '@/atlas/Atlas';
import {shareImage} from '@/lib/share-image';
export const Route=createFileRoute('/map')({staticData:{sitemap:true},head:()=>({meta:[{title:'County Map | VESSOUL Community Atlas'},{name:'description',content:'Explore county indicators and community decision pins.'},{property:'og:title',content:'County Map | VESSOUL Community Atlas'},{property:'og:description',content:'Explore county indicators and community decision pins.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...shareImage]}),component:Atlas});
