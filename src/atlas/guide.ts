export async function sampleGuide(prompt:string,options:{onText:(chunk:{text:string})=>void}){
 const response=await fetch('/api/arti',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})});
 if(!response.ok||!response.body)throw new Error('Arti unavailable');
 const reader=response.body.getReader();const decoder=new TextDecoder();let text='';
 for(;;){const {done,value}=await reader.read();if(done)break;text+=decoder.decode(value,{stream:true});options.onText({text})}text+=decoder.decode();return{text};
}
