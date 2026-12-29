import {createFileRoute} from '@tanstack/react-router';
import {Atlas} from '@/atlas/Atlas';
import {shareImage} from '@/lib/share-image';
export const Route=createFileRoute('/results')({staticData:{sitemap:false},head:()=>({meta:[{name:'robots',content:'noindex'},{title:'Results | VESSOUL Community Atlas'},{name:'description',content:'Read the group’s rankings, concerns, and community responses.'},{property:'og:title',content:'Results | VESSOUL Community Atlas'},{property:'og:description',content:'Read the group’s rankings, concerns, and community responses.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...shareImage]}),component:Atlas});
