import {createFileRoute} from '@tanstack/react-router';
import {Atlas} from '@/atlas/Atlas';
// Invite links and return links land here. Their keys travel after the "#", which browsers never send to a server.
export const Route=createFileRoute('/join')({head:()=>({meta:[{title:'Join your group | VESSOUL Community Atlas'},{name:'description',content:'Join your group with a name or initials. No email address or account is needed.'},{name:'robots',content:'noindex'},{name:'referrer',content:'no-referrer'},{property:'og:title',content:'Join your group | VESSOUL Community Atlas'},{property:'og:description',content:'Join your group with a name or initials, then rank the options.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Atlas});
